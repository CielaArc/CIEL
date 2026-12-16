// Each entry couples an inscription to an independent episode. The second
// impression is a seeded, ordered selection of episodes, never button IDs.
const CANTOS=[
    ['地狱篇','Inferno','九圈之下','从林勃到冰湖，按但丁下行的顺序依次选取九处刑境。',[
        ['无刑的叹息','荷马迎接来客','古代诗人同居林勃，叹息源于无望。','IV'],
        ['不息的狂风','弗兰切斯卡追忆共读之书','相爱的灵魂被风暴裹挟，书中写的是兰斯洛特。','V'],
        ['冰雹与污泥','恰科预言佛罗伦萨的纷争','刻耳柏洛斯看守暴食者，污雨永不停歇。','VI'],
        ['推重物相撞','普路托发出难解的喊声','吝啬与挥霍两队彼此相撞，又转身推石。','VII'],
        ['冥河泥沼','菲利波攀住渡船','愤怒者争斗，郁结者在斯堤克斯沼泽下叹息。','VIII'],
        ['敞开的火墓','法里纳塔挺身而起','他从异端者的火墓中昂起上身。','X'],
        ['血河与枯林','折枝处渗血并说话','暴力之圈包括血河、自尽者之林和火雨沙地。','XIII'],
        ['十道恶沟','尤利西斯述说最后的航行','献诈谋者藏在火舌中，所在的恶沟共有十道。','XXVI'],
        ['封冻的湖面','乌戈利诺述说饥饿塔','背叛者冻在科奇托湖，伯爵在此回忆囚塔。','XXXIII']
    ]],
    ['炼狱篇','Purgatorio','七印之山','从山门向地上乐园登高。按天使抹去额上七个 P 的次序，复原七层净罪台。',[
        ['负石俯身','细密画家奥德里西谈论虚名','负重者弯腰，学习谦卑，以洗去骄傲。','XI'],
        ['铁丝缝目','萨皮娅为故乡的败绩欢喜','嫉妒者披着岩色粗衣，眼睑被缝合。','XIII'],
        ['浓烟蔽日','马可论自由意志','愤怒遮蔽理智，烟中的人唱羔羊经。','XVI'],
        ['奔跑不息','维罗纳的院长经过','怠惰者一面疾奔，一面呼喊热忱的榜样。','XVIII'],
        ['伏地受缚','教宗阿德里安五世讲述悔悟','贪财者俯卧，昔日只顾尘世。','XIX'],
        ['仰望果树','福雷塞谈妻子的祷告','暴食者形体消瘦，受清泉与果香的考验。','XXIII'],
        ['烈火为墙','阿尔诺用故乡的语言作答','欲念在最后的火中净化，诗人用奥克语作答。','XXVI']
    ]],
    ['天堂篇','Paradiso','星辰的阶梯','以人间为起点，沿贝雅特丽齐的上升轨迹，排列进入至高天前的九重天。',[
        ['月球天','皮卡尔达述说未能守完的誓愿','脸庞宛如水中倒影，生前被迫离开修院。','III'],
        ['水星天','查士丁尼回顾帝国之鹰的历史','渴求荣誉的善灵栖身于离太阳最近的行星。','VI'],
        ['金星天','查理·马特谈后代禀赋','爱的星辰上，王子与诗人相认。','VIII'],
        ['太阳天','阿奎那赞颂方济各','智慧之灵围成光环，多明我会士称颂另一修会。','XI'],
        ['火星天','先祖卡恰圭达预言流亡','十字光辉中，先祖说起他乡面包的咸味。','XVII'],
        ['木星天','正义者从字母聚成鹰','众光写出劝君王爱正义的句子，再从末字变形。','XVIII'],
        ['土星天','彼得·达米安沿金梯而下','默观者静默，无歌声的金梯通往高处。','XXI'],
        ['恒星天','彼得考问信德','在双子座的星空，彼得、雅各和约翰依次考问三德。','XXIV'],
        ['原动天','贝雅特丽齐解释九圈天使','环绕光点的天使按爱与智慧排列，并映照九重天。','XXVIII']
    ]]
];
class Canticle{
    constructor(f,seed){
        this.index=({2:0,5:1,7:2})[f];
        [this.name,this.latin,this.title,this.task,this.rows]=CANTOS[this.index];
        const roll=random(hash(seed^f*57121));
        const shuffle=values=>{
            const deck=values.slice();
            for(let i=deck.length-1;i>0;i--){
                const j=floor(roll()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
            }
            return deck;
        };
        this.route=this.rows.map((_,i)=>i);
        this.tiles=shuffle(this.route);
        if(this.tiles.every((n,i)=>n===i))this.tiles.reverse();
        this.verses=shuffle(this.route).slice(0,4+this.index);
        if(this.index===2){
            // Engraved worm gear. A circle sets the starting tooth, and
            // the terrace advances the dial. Sample without replacement.
            const pairs=shuffle(Array.from({length:63},(_,i)=>[i%9,floor(i/9)]));
            this.locks=[];this.teeth=[];
            for(const [pit,hill] of pairs){
                const result=(pit+hill+1)%9;
                if(this.teeth.includes(result)||this.locks.some(([p,h])=>p===pit||h===hill))continue;
                this.locks.push([pit,hill]);this.teeth.push(result);
                if(this.teeth.length===5)break;
            }
        }
        this.stage=0;this.picks=[];this.hint=0;this.errors=0;this.message='';
    }
    get sequence(){return [this.route,this.verses,this.teeth][this.stage]}
    dial(){
        let marks='';
        for(let j=0;j<72;j++){
            const a=j*5;
            marks+='<path transform="rotate('+a+')" d="M0 -104v'+(j%8?4:15)+'"/>';
            if(j%8)continue;
            const v=sin(a*DEG),u=-cos(a*DEG);
            marks+='<text x="'+(79*v)+'" y="'+(79*u+4)+'">'+['I','II','III','IV','V','VI','VII','VIII','IX'][j/8]+'</text>';
            marks+='<ellipse rx="9" ry="30" cy="-30" transform="rotate('+a+')"/>';
        }
        const angle=40*(this.picks.at(-1)??0);
        return '<svg viewBox="-112 -112 224 224"><circle r="107" fill="#e7d8b6de"/><circle r="104"/><circle r="94"/><circle r="66"/><circle r="63"/>'+
            marks+'<path d="M0 -90L5 -13 0 26 -5 -13Z" fill="#813c24" transform="rotate('+angle+')"/><circle r="7" fill="#e7d8b6"/></svg>';
    }
    input(key){
        const seq=this.sequence,list=this.picks;
        const i=this.tiles[+key-1];
        this.message='';
        if(key==='Hint')this.hint=(this.hint+1)%3;
        if(key==='Undo')list.pop();
        if(key==='Reset')this.picks=[];
        if(i!==undefined){
            if(list.includes(i))list.splice(list.indexOf(i),1);
            else if(list.length<seq.length)list.push(i);
            else this.message='印槽已满。再按一次已选图签即可取下。';
        }
        if(key!=='Seal')return;
        if(list.length!==seq.length){this.message='尚有空槽，请把图签填满。';return 'fail'}
        const miss=seq.findIndex((n,j)=>n!==list[j]);
        if(miss>=0){
            this.errors++;this.message='第 '+(miss+1)+' 印错位。已保留此前正确的顺序。';
            list.splice(miss);return 'fail';
        }
        if(this.stage===1&&this.index===2){
            this.stage=2;this.picks=[];this.hint=0;
            this.message='两层印迹已经重合。将三篇的刻度叠在一起。';return 'pass';
        }
        if(this.stage)return 'solve';
        this.stage=1;this.hint=0;this.picks=[];this.tiles=this.route.slice();
        this.message='第一重封印已开，图签已按原典归位。';return 'pass';
    }
    show(){
        const panel=$('panel'),before=$('canto')?panel.scrollTop:0;
        const seq=this.sequence,n=this.picks.length,slot=min(n,seq.length-1),next=this.rows[seq[slot]];
        const wheel=this.stage===2;
        const verses=wheel?this.locks.map(([a,b])=>CANTOS[0][4][a][1]+'　×　'+CANTOS[1][4][b][0]):this.verses.map(v=>this.rows[v][1]);
        const verse=this.stage?verses.map((v,j)=>'<li class="'+(j<n?'copied':j===n?'inFocus':'')+'">'+v+'</li>').join(''):'';
        const [pit,hill]=wheel?this.locks[slot]:[];
        const note=wheel?'从「'+CANTOS[0][4][pit][0]+'」所在的第 '+(pit+1)+' 圈起步，向前走 '+(hill+1)+' 格。':'歌 '+next[3]+'　'+next[2];
        const hint=this.hint?'<p class="scholium">第 '+(slot+1)+' 印　·　'+note+(this.hint===2?'　对应「'+next[0]+'」。':'')+'</p>':'';
        const tray=seq.map((_,j)=>'<i class="'+(j===n?'active':'')+'">'+(j<n?this.tiles.indexOf(this.picks[j])+1:'')+'</i>').join('');
        const tiles=this.tiles.map((id,j)=>{
            const k=this.picks.indexOf(id);
            return '<button data-act="ink'+(j+1)+'" aria-pressed="'+(k>=0)+'"><small>'+(j+1)+'</small>'+this.rows[id][0]+(k>=0?'<b>'+(k+1)+'</b>':'')+'</button>';
        }).join('');
        panel.innerHTML='<article id="canto" class="folio'+this.index+'"><aside aria-hidden="true">'+(wheel?this.dial():'')+'<span>La Divina Commedia</span><strong>'+this.latin+'</strong></aside>'+
            '<section><header>神 曲　 /　'+this.name+'　　·　　'+['I　行迹','II　证言','III　三界轮'][this.stage]+'</header><h2 id="panelName">'+(wheel?'三界同刻':this.title)+'</h2>'+
            '<p>'+(wheel?'以左侧证言所在的地狱圈数为起点，在九重天上顺行右侧净罪台的层数。起点不计步，第九天之后回到第一天。':this.stage?'依下列证言的书写顺序，选出每件事发生的地点。':this.task)+'</p>'+
            (verse?'<ol'+(wheel?' class="teeth"':'')+'>'+verse+'</ol>':'')+
            '<div class="cantoTray" aria-label="已选顺序">'+tray+'</div><div class="cantoTiles">'+tiles+'</div>'+
            '<div class="proof" role="status">'+(this.message||'按编号或点图签入槽，再选同一签可撤下。')+'</div>'+hint+
            '<footer><button data-act="inkUndo">撤回</button><button data-act="inkReset">清空</button>'+
            '<button data-act="inkHint">'+['查注','详注','收起'][this.hint]+'</button><button data-act="inkSeal">'+(this.stage===(this.index===2?2:1)?'解印':'校勘')+'</button></footer></section></article>';
        panel.scrollTop=before;
    }
}
