#pragma once
// The Windows SDK defines the same ABI for WinRT event registrations.
#ifndef _EventRegistrationToken_
#define _EventRegistrationToken_
typedef struct EventRegistrationToken { INT64 value; } EventRegistrationToken;
#endif
