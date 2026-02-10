# PicoCRM - Persian HubSpot Overlay

پیکو سی‌آرام یک معماری تولیدی برای جایگزینی رابط کاربری HubSpot برای تیم‌های فارسی‌زبان است که با API رسمی هاب‌اسپات کار می‌کند.

## معماری

- `src/PicoCRM.Frontend`:
  - Blazor WebAssembly
  - الگوی MVVM (ViewModel های مستقل برای هر صفحه)
  - RTL سراسری و نمایش فارسی
  - کلاینت HTTP تایپ‌شده
- `src/PicoCRM.Api`:
  - BFF بر پایه ASP.NET Core
  - مدیریت OAuth Authorization Code
  - نرمال‌سازی خطاها به پیام فارسی
  - Endpoint های REST برای CRM و احراز هویت
- `src/PicoCRM.Application`:
  - قراردادها و سرویس‌های کاربردی بدون وابستگی به زیرساخت
  - نگاشت مرکزی برچسب فیلدها به فارسی
- `src/PicoCRM.Infrastructure`:
  - یکپارچه‌ساز HubSpot با endpoint های رسمی v3
  - نگهداری امن توکن با Data Protection
  - مدیریت refresh/revoke
  - سیاست retry برای 429/5xx با Polly
- `src/PicoCRM.Domain`:
  - مدل‌های دامنه تایپ‌شده

## جریان OAuth

1. Frontend از `api/auth/authorize` لینک مجوز را دریافت می‌کند.
2. کاربر در HubSpot احراز هویت می‌کند.
3. کد مجوز به `api/auth/callback` ارسال می‌شود.
4. API توکن را دریافت و رمزنگاری‌شده ذخیره می‌کند.
5. پیش از هر عملیات CRM، اعتبار توکن بررسی و در صورت نیاز refresh می‌شود.
6. Logout از `api/auth/logout/{portalId}` انجام و revoke فراخوانی می‌شود.

## اشیای پشتیبانی‌شده

از طریق enum `CrmObjectType` و endpoint یکپارچه `api/crm/{portalId}/{objectType}`:
- Contact, Company, Deal, Ticket
- Note, Task, Call, Email, Meeting

## اجرای پروژه

```bash
dotnet restore PicoCRM.sln
dotnet build PicoCRM.sln
dotnet run --project src/PicoCRM.Api
dotnet run --project src/PicoCRM.Frontend
```

> قبل از اجرا، مقادیر `HubSpot:ClientId` و `HubSpot:ClientSecret` در `src/PicoCRM.Api/appsettings.json` را مقداردهی کنید.
