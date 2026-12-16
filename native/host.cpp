// Windows x64 host for the same offline build as index.html. The in-memory
// response has a stable, non-routable origin, including after moving the game.
#define NOMINMAX
#define WIN32_LEAN_AND_MEAN
#define WINVER 0x0A00
#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0A00
#endif
#include <windows.h>
#include <objbase.h>
#include <shlwapi.h>
#include <shlobj.h>
#include <WebView2.h>
#include "callbacks.inc"
#include <wchar.h>

struct EmbeddedResource {
    const wchar_t* uri;
    unsigned short id;
    const wchar_t* typeHeader;
};
#include "resources.inc"
static constexpr const wchar_t* origin=embedded[0].uri;

static HWND windowHandle;
static ICoreWebView2Environment* env;
static ICoreWebView2Controller* controller;
static ICoreWebView2* browser;
static bool full, closing, verify;
static int statusCode;
static ULONGLONG verifyStart;
static unsigned verifyFiles,verifyBytes;
static WINDOWPLACEMENT savedWindow{sizeof(WINDOWPLACEMENT)};
static const wchar_t *title=L"隙城 · CIEL";
static HMODULE webViewLoader;
static EventRegistrationToken subscription;
static void cleanExit(int code=0){
    statusCode=code;
    PostMessageW(windowHandle,WM_APP+23,0,0);
}
static void logLine(const wchar_t *line){
    if(!verify)return;
    HANDLE file=CreateFileW(L"build\\host-test.txt",FILE_APPEND_DATA,FILE_SHARE_READ,nullptr,OPEN_ALWAYS,FILE_ATTRIBUTE_NORMAL,nullptr);
    if(file==INVALID_HANDLE_VALUE)return;
    char buffer[1600];
    int len=WideCharToMultiByte(CP_UTF8,0,line,-1,buffer,sizeof(buffer),nullptr,nullptr);
    DWORD n;
    if(len>0)WriteFile(file,buffer,len-1,&n,nullptr);
    WriteFile(file,"\r\n",2,&n,nullptr);CloseHandle(file);
}
static void fail(const wchar_t *message,HRESULT hr){
    if(closing)return;
    wchar_t msg[700];wsprintfW(msg,L"%s\n\n0x%08X",message,(unsigned)hr);
    if(verify)logLine(msg);else MessageBoxW(windowHandle,msg,title,MB_OK|MB_ICONERROR);
    cleanExit(2);
}
// All handlers have application lifetime. GUIDs are generated from the SDK header.
template<class T,typename A,typename B>struct Handler final : T{
    using Action=HRESULT(*)(A,B);
    Action call;
    explicit Handler(Action fn):call(fn){}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID iid,void **out) override{
        if(!out)return E_POINTER;
        *out=nullptr;
        if(IsEqualGUID(iid,IID_IUnknown)||IsEqualGUID(iid,InterfaceId<T>::value)){
            *out=static_cast<T*>(this);AddRef();return S_OK;
        }
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef()override{return 2;}
    ULONG STDMETHODCALLTYPE Release()override{return 1;}
    HRESULT STDMETHODCALLTYPE Invoke(A a,B b)override{return call(a,b);}
};
static void fit(){
    if(controller){
        RECT rect{};GetClientRect(windowHandle,&rect);
        if(rect.right>0&&rect.bottom>0)controller->put_Bounds(rect);
    }
}
static void fullscreen(bool value){
    if(value==full||verify)return;
    full=value;
    if(value){
        GetWindowPlacement(windowHandle,&savedWindow);
        MONITORINFO info{sizeof(MONITORINFO)};
        GetMonitorInfoW(MonitorFromWindow(windowHandle,MONITOR_DEFAULTTONEAREST),&info);
        RECT r=info.rcMonitor;
        SetWindowLongPtrW(windowHandle,GWL_STYLE,WS_POPUP|WS_VISIBLE);
        SetWindowPos(windowHandle,HWND_TOP,r.left,r.top,r.right-r.left,r.bottom-r.top,SWP_FRAMECHANGED|SWP_NOOWNERZORDER);
    }else{
        SetWindowLongPtrW(windowHandle,GWL_STYLE,WS_OVERLAPPEDWINDOW|WS_VISIBLE);
        SetWindowPlacement(windowHandle,&savedWindow);
        SetWindowPos(windowHandle,nullptr,0,0,0,0,SWP_NOZORDER|SWP_FRAMECHANGED|SWP_NOSIZE|SWP_NOMOVE);
    }
    fit();
}
static HRESULT screenChanged(ICoreWebView2* b,IUnknown*){
    BOOL yes=FALSE;b->get_ContainsFullScreenElement(&yes);fullscreen(yes!=FALSE);return S_OK;
}
static const EmbeddedResource* resourceFor(const wchar_t* uri,const wchar_t* method){
    if(!uri||!method||wcscmp(method,L"GET")!=0)return nullptr;
    for(const auto& resource:embedded)
        if(wcscmp(uri,resource.uri)==0)return &resource;
    return nullptr;
}
static HRESULT routeResource(ICoreWebView2*,ICoreWebView2WebResourceRequestedEventArgs *args){
    ICoreWebView2WebResourceRequest* request=nullptr;
    if(FAILED(args->get_Request(&request))||!request)return E_FAIL;
    LPWSTR url=nullptr,method=nullptr;
    request->get_Uri(&url);request->get_Method(&method);
    request->Release();
    const auto* match=resourceFor(url,method);
    CoTaskMemFree(url);CoTaskMemFree(method);
    IStream *stream=nullptr;
    if(match){
        HRSRC resource=FindResourceW(nullptr,MAKEINTRESOURCEW(match->id),RT_RCDATA);
        HGLOBAL data=resource?LoadResource(nullptr,resource):nullptr;
        const auto* bytes=data?(const BYTE*)LockResource(data):nullptr;
        UINT size=bytes?SizeofResource(nullptr,resource):0;
        if(!size)return HRESULT_FROM_WIN32(ERROR_RESOURCE_DATA_NOT_FOUND);
        stream=SHCreateMemStream(bytes,size);
        if(!stream)return E_OUTOFMEMORY;
        if(verify){
            ++verifyFiles;verifyBytes+=size;
            logLine(match->uri);
        }
    }
    // No network dependencies, including at boot. A moved or upgraded copy
    // must not inherit a different build's document or art from HTTP cache.
    wchar_t headers[768]={};
    lstrcpyW(headers,match?match->typeHeader:L"Content-Type: text/plain; charset=utf-8\r\n");
    lstrcatW(headers,L"Cache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\n");
    if(match==embedded){
        lstrcatW(headers,L"Content-Security-Policy: default-src 'none'; img-src 'self' data: blob:; "
            L"font-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; "
            L"worker-src blob:; connect-src 'self'; base-uri 'none'\r\n");
    }
    ICoreWebView2WebResourceResponse *res=nullptr;
    HRESULT hr=env->CreateWebResourceResponse(stream,match?200:404,match?L"OK":L"Not Found",headers,&res);
    if(stream)stream->Release();
    if(SUCCEEDED(hr)&&res){hr=args->put_Response(res);res->Release();}
    return hr;
}
static HRESULT keyEvent(ICoreWebView2Controller*,ICoreWebView2AcceleratorKeyPressedEventArgs *args){
    UINT key=0;COREWEBVIEW2_KEY_EVENT_KIND kind;
    args->get_VirtualKey(&key);args->get_KeyEventKind(&kind);
    if(key==VK_F11){
        if(kind==COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN)PostMessageW(windowHandle,WM_APP+15,0,0);
        args->put_Handled(TRUE);
    }
    return S_OK;
}
static HRESULT finishedSave(HRESULT hr,LPCWSTR ready){
    // Large damage archives publish the localStorage head only after IndexedDB
    // commits. Keep the WebView alive until the in-flight transaction finishes.
    if(SUCCEEDED(hr)&&ready&&lstrcmpW(ready,L"false")==0)SetTimer(windowHandle,10,70,nullptr);
    else cleanExit();
    return S_OK;
}
// Smoke checks run in their own disposable WebView profile. Poll only for
// asynchronous milestones. Each world transition and impact must run once.
struct VerifyStage { const wchar_t *name,*script; };
static constexpr VerifyStage stages[]={
    {L"home and illustrated guide",LR"js((()=>{
        if(typeof app==='undefined'||!app.running||app.screen!=='home'){
            const text=document.getElementById('loadText')?.textContent;
            return text?.startsWith('启动失败')?text:false;
        }
        app.guide.open();
        return app.screen==='guide'||'Guide did not open';
    })())js"},
    {L"guide, first plate",LR"js((()=>{
        if($('guide').getAttribute('aria-busy')==='true')return false;
        const art=$('guideArt').firstElementChild;
        if(art?.naturalWidth!==1600||art.naturalHeight!==1000)return 'First illustrated leaf missing';
        app.guide.practise('KeyW');
        if(app.guide.focus!==0||app.game)return 'Guide touched the world';
        app.guide.turn(7);return true;
    })())js"},
    {L"guide, last plate and intro",LR"js((()=>{
        if($('guide').getAttribute('aria-busy')==='true')return false;
        const art=$('guideArt').firstElementChild;
        if(art?.naturalWidth!==1600||art.naturalHeight!==1000||app.guide.page!==7)return 'Last illustrated leaf missing';
        app.back();
        if(app.screen!=='home')return 'Guide did not close';
        app.start(1709,false);
        return app.screen==='cinema'||'Introduction failed';
    })())js"},
    {L"city render, impact and save",LR"js((()=>{
        if(!app.cine.running)return 'Introduction did not start';
        const first=loadPlate(0);
        if(first.failed)return 'Plate 0 missing';
        if(!first.loaded)return false;
        app.cine.finish();
        const game=app.game;
        game.tick(1/90);
        game.render();
        if(game.player.hp!==100||W.isSea()||W.blockCount()<1000||app.renderer.gl.getError())return 'City rendering failed';
        game.player.pitch=-1.52;
        game.tick(1/90);
        game.shock();
        window.verifyCuts=W.damageCount();
        if(!verifyCuts||!game.store())return 'No saved impact';
        game.crossWorld();
        for(let i=0;i<218;i++)game.tick(1/90);
        if(!game.sea||!W.isSea()||W.damageCount()||!game.player.ground)return 'Crossing failed';
        game.render();
        loadPlate(30);
        loadPlate(34);loadPlate(35);loadPlate(37);
        app.renderer.prepareWorld(true).then(()=>window.verifyTexture=true).catch(()=>window.verifyTexture=false);
        return !app.renderer.gl.getError()||'Sea rendering failed';
    })())js"},
    {L"plates 30/34/35/37, gravity and opposite shore",LR"js((()=>{
        if(window.verifyTexture===false)return 'Deferred surfaces missing';
        if(window.verifyTexture!==true)return false;
        for(const id of [30,34,35,37]){
            const plate=loadPlate(id);
            if(plate.failed)return 'Plate '+id+' missing';
            if(!plate.loaded)return false;
            if(plate.arr.length!==(separatedPlate(id)?3:1)||!plate.arr.every(im=>im.width===2500&&im.height===1250))return 'Plate layers missing';
        }
        const game=app.game;
        game.turnWorld();
        for(let i=0;i<1206;i++)game.tick(1/90);
        game.render();
        if(game.up!==-1||game.s.turns!==1||!game.player.ground||game.camera().u[1]>-.89||
           Math.abs(game.player.p[1]-TIDE_ZERO-TIDE_SPAN)>.35||app.renderer.gl.getError())return 'Opposite shore failed';
        app.pause();
        if(!game.store())return 'Save failed';
        loadPlate(38);
        window.verifyRestore=null;
        saveVault.read().then(s=>window.verifyRestore=s||false).catch(()=>window.verifyRestore=false);
        return true;
    })())js"},
    {L"reload, ferry and return to the damaged city",LR"js((()=>{
        if(window.verifyRestore===null)return false;
        const finalPrint=loadPlate(38);
        if(finalPrint.failed)return 'Plate 38 missing';
        if(!finalPrint.loaded)return false;
        const save=window.verifyRestore;
        if(!save||!checkSave(save)||!save.sea||save.up!==-1||save.turns!==1)return 'Invalid shore save';
        app.saved=save;
        app.start(1709,true);
        const game=app.game;
        const step=n=>{for(let i=0;i<n;i++)game.tick(1/90)};
        step(39);
        if(!game.sea||game.up!==-1||!game.player.ground||!W.isSea())return 'Inverted reload failed';
        const belt={x:-2,z:1,a:Math.PI*.53,offset:.2};
        const basis=beltFrame(belt);
        game.transit([-2,0,1],plus(basis.c,basis.u,.49),' ');
        game.travel.arc=belt;game.travel.up=1;step(205);
        if(!game.ribbon||!checkSave(structuredClone(game.state())))return 'Half-twist failed';
        game.render();
        if(app.renderer.gl.getError())return 'Belt rendering failed';
        game.sailOut();
        step(220);
        game.render();
        if(!game.player.ground||W.station(...game.cell)!==7||app.renderer.gl.getError())return 'Ferry failed';
        game.crossWorld();
        step(222);
        if(game.sea||W.isSea()||W.damageCount()!==window.verifyCuts)return 'City damage did not survive';
        return W.capacityErrors()===0&&game.store()||'Final world save failed';
    })())js"}
};
static constexpr int stageCount=sizeof(stages)/sizeof(stages[0]);
static int testStage=0;
static bool testingNow=false;
static HRESULT verifyResult(HRESULT hr,LPCWSTR result){
    testingNow=false;
    if(FAILED(hr)){fail(L"ExecuteScript",hr);return S_OK;}
    logLine(stages[testStage].name);
    logLine(result?result:L"null");
    if(!result||wcscmp(result,L"null")==0){cleanExit(8);return S_OK;}
    if(result&&result[0]==L'"'){cleanExit(8);return S_OK;}
    if(result&&lstrcmpW(result,L"true")==0){
        if(testStage==0){
            wchar_t line[162];
            wsprintfW(line,L"home check %u ms, %u responses, %u bytes",
                (unsigned)(GetTickCount64()-verifyStart),verifyFiles,verifyBytes);
            logLine(line);
        }
        if(++testStage>=stageCount)cleanExit(0);
    }
    return S_OK;
}
using ScriptHandler=Handler<ICoreWebView2ExecuteScriptCompletedHandler,HRESULT,LPCWSTR>;
static ScriptHandler check(verifyResult), onSaved(finishedSave);
static void verifyStep(){
    if(testingNow||!browser||testStage>=stageCount)return;
    testingNow=true;
    HRESULT hr=browser->ExecuteScript(stages[testStage].script,&check);
    if(FAILED(hr))fail(L"Test dispatch failed",hr);
}
static HRESULT navigationDone(ICoreWebView2*,ICoreWebView2NavigationCompletedEventArgs *args){
    BOOL success=FALSE;args->get_IsSuccess(&success);
    if(!success)fail(L"无法载入城市。请确认安装了最新的 Microsoft Edge WebView2 运行时。",E_FAIL);
    if(verify){logLine(L"navigation");SetTimer(windowHandle,7,318,nullptr);}
    return S_OK;
}
static HRESULT gotController(HRESULT hr,ICoreWebView2Controller *c){
    if(FAILED(hr)||!c){fail(L"无法创建绘图窗口。",hr);return S_OK;}
    controller=c;c->AddRef();
    hr=c->get_CoreWebView2(&browser);
    if(FAILED(hr)||!browser){fail(L"WebView2 运行时未能启动。",hr);return S_OK;}
    ICoreWebView2Settings *settings=nullptr;
    if(SUCCEEDED(browser->get_Settings(&settings))&&settings){
        settings->put_AreDefaultContextMenusEnabled(FALSE);
        settings->put_IsZoomControlEnabled(FALSE);settings->put_IsStatusBarEnabled(FALSE);
        settings->put_AreDevToolsEnabled(FALSE);settings->Release();
    }
    static Handler<ICoreWebView2WebResourceRequestedEventHandler,ICoreWebView2*,ICoreWebView2WebResourceRequestedEventArgs*> request(routeResource);
    static Handler<ICoreWebView2ContainsFullScreenElementChangedEventHandler,ICoreWebView2*,IUnknown*> fullscreenEvent(screenChanged);
    static Handler<ICoreWebView2NavigationCompletedEventHandler,ICoreWebView2*,ICoreWebView2NavigationCompletedEventArgs*> done(navigationDone);
    static Handler<ICoreWebView2AcceleratorKeyPressedEventHandler,ICoreWebView2Controller*,ICoreWebView2AcceleratorKeyPressedEventArgs*> keys(keyEvent);
    hr=browser->AddWebResourceRequestedFilter(L"https://lacuna.invalid/*",COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL);
    if(SUCCEEDED(hr))hr=browser->add_WebResourceRequested(&request,&subscription);
    if(FAILED(hr)){fail(L"无法载入离线资源。",hr);return S_OK;}
    browser->add_ContainsFullScreenElementChanged(&fullscreenEvent,&subscription);
    browser->add_NavigationCompleted(&done,&subscription);
    controller->add_AcceleratorKeyPressed(&keys,&subscription);
    fit();c->put_IsVisible(TRUE);
    if(!verify)c->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
    hr=browser->Navigate(origin);
    if(FAILED(hr))fail(L"载入失败。",hr);
    return S_OK;
}
static HRESULT gotEnvironment(HRESULT hr,ICoreWebView2Environment *environment){
    if(FAILED(hr)||!environment){
        fail(L"无法打开窗口。请更新 Microsoft Edge WebView2 或直接双击游戏目录里的 index.html。",hr);
        return S_OK;
    }
    env=environment;env->AddRef();
    static Handler<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler,HRESULT,ICoreWebView2Controller*> created(gotController);
    hr=env->CreateCoreWebView2Controller(windowHandle,&created);
    if(FAILED(hr))fail(L"创建窗口失败。",hr);
    return S_OK;
}
static LRESULT CALLBACK proc(HWND h,UINT msg,WPARAM w,LPARAM l){
    switch(msg){
        case WM_SIZE:
            if(controller)controller->put_IsVisible(w!=SIZE_MINIMIZED);
            fit();return 0;
        case WM_DPICHANGED:{
            RECT *r=(RECT*)l;
            if(!full)SetWindowPos(h,nullptr,r->left,r->top,r->right-r->left,r->bottom-r->top,SWP_NOZORDER|SWP_NOACTIVATE);
            fit();return 0;
        }
        case WM_GETMINMAXINFO:{
            auto *info=(MINMAXINFO*)l;info->ptMinTrackSize.x=804;info->ptMinTrackSize.y=506;return 0;
        }
        case WM_SETFOCUS:if(controller&&!verify)controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);return 0;
        case WM_APP+15:fullscreen(!full);return 0;
        case WM_TIMER:
            if(w==7&&verify)verifyStep();
            if(w==8&&verify){logLine(L"Timeout");cleanExit(8);}
            if(w==9&&closing)cleanExit();
            if(w==10&&closing){
                KillTimer(h,10);
                if(!browser||FAILED(browser->ExecuteScript(L"!saveVault.active",&onSaved)))cleanExit();
            }
            return 0;
        case WM_CLOSE:
            if(closing)return 0;
            if(browser){
                closing=true;SetTimer(h,9,8000,nullptr);
                if(SUCCEEDED(browser->ExecuteScript(L"typeof app==='undefined'||app.prepareClose()",&onSaved)))return 0;
            }
            cleanExit();return 0;
        case WM_APP+23:
            if(controller)controller->Close();DestroyWindow(h);return 0;
        case WM_DESTROY:PostQuitMessage(statusCode);return 0;
    }
    return DefWindowProcW(h,msg,w,l);
}
int WINAPI wWinMain(HINSTANCE instance,HINSTANCE,LPWSTR args,int show){
    verify=lstrcmpW(args,L"--verify")==0;
    if(verify){
        verifyStart=GetTickCount64();
        CreateDirectoryW(L"build",nullptr);
        if(!resourceFor(origin,L"GET")||resourceFor(origin,L"POST")||
           resourceFor(L"https://lacuna.invalid/assets/unknown",L"GET"))return 7;
    }
    if(FAILED(CoInitializeEx(nullptr,COINIT_APARTMENTTHREADED)))return 2;
    WNDCLASSW wc{};wc.hInstance=instance;wc.lpfnWndProc=proc;wc.lpszClassName=L"LacunaCityWindow";
    wc.hIcon=LoadIconW(instance,MAKEINTRESOURCEW(1));wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);
    wc.hbrBackground=(HBRUSH)GetStockObject(BLACK_BRUSH);
    RegisterClassW(&wc);
    RECT work{};SystemParametersInfoW(SPI_GETWORKAREA,0,&work,0);
    int maxW=work.right-work.left,maxH=work.bottom-work.top;
    int width=maxW*89/100,height=width*9/16;
    if(height>maxH*89/100){height=maxH*89/100;width=height*16/9;}
    int x=work.left+(maxW-width)/2,y=work.top+(maxH-height)/2;
    windowHandle=CreateWindowExW(0,wc.lpszClassName,title,WS_OVERLAPPEDWINDOW,x,y,width,height,nullptr,nullptr,instance,nullptr);
    if(!windowHandle)return 3;
    if(!verify){ShowWindow(windowHandle,show);UpdateWindow(windowHandle);}
    if(verify){logLine(L"start");SetTimer(windowHandle,8,25000,nullptr);}
    wchar_t path[1024]={};
    GetModuleFileNameW(nullptr,path,987);PathRemoveFileSpecW(path);lstrcatW(path,L"\\WebView2Loader.dll");
    webViewLoader=LoadLibraryExW(path,nullptr,LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR|LOAD_LIBRARY_SEARCH_SYSTEM32);
    auto create=webViewLoader?(decltype(&CreateCoreWebView2EnvironmentWithOptions))GetProcAddress(webViewLoader,"CreateCoreWebView2EnvironmentWithOptions"):nullptr;
    if(!create)fail(L"未找到同目录下的 WebView2Loader.dll。请完整解压游戏，或打开 index.html。",HRESULT_FROM_WIN32(GetLastError()));
    else{
        wchar_t dir[1024]={};
        if(verify)GetFullPathNameW(L"build\\host-profile",1023,dir,nullptr);
        else{
            SHGetFolderPathW(nullptr,CSIDL_LOCAL_APPDATA|CSIDL_FLAG_CREATE,nullptr,SHGFP_TYPE_CURRENT,dir);
            lstrcatW(dir,L"\\Lacuna");CreateDirectoryW(dir,nullptr);
            lstrcatW(dir,L"\\City");
        }
        static Handler<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler,HRESULT,ICoreWebView2Environment*> ready(gotEnvironment);
        HRESULT hr=create(nullptr,dir,nullptr,&ready);
        if(FAILED(hr))fail(L"WebView2 未安装或不可用。可直接使用浏览器打开 index.html。",hr);
    }
    MSG m{};
    while(GetMessageW(&m,nullptr,0,0)>0){TranslateMessage(&m);DispatchMessageW(&m);}
    if(browser)browser->Release();if(controller)controller->Release();if(env)env->Release();
    CoUninitialize();
    if(webViewLoader)FreeLibrary(webViewLoader);
    return (int)m.wParam;
}
