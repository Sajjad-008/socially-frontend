# Socially

رابط کاربری یک شبکه اجتماعی مشابه X (توییتر)، پروژه پایانی بوت‌کمپ فرانت‌اند. کاربران می‌توانند ثبت‌نام و ورود کنند، پست بسازند و حذف کنند، لایک و کامنت بگذارند، دیگران را دنبال کنند، پروفایل خود را ویرایش کنند و اعلان‌ها را ببینند.

- فاز ۱: پیاده‌سازی UI بر اساس Figma (Dark و Light، Responsive)
- فاز ۲: اتصال به API واقعی (Authentication، پست‌ها، کاربران، اعلان‌ها)

## امکانات

- ثبت‌نام، ورود و خروج با session واقعی (cookie)
- فید پست‌ها، ساخت و حذف پست (با تأیید)، لایک (Optimistic Update) و کامنت
- پروفایل کاربر، تب Posts و Likes، ویرایش پروفایل، Follow و Unfollow
- پیشنهاد کاربران (Who to Follow)
- اعلان‌ها و «Mark all as read»
- تم Dark و Light و منوی کشویی موبایل
- حالت‌های Loading (Skeleton)، Error (با «Try again») و خالی، و Toast برای خطای عملیات

## تکنولوژی‌ها

React 19، TypeScript، Vite، Tailwind CSS 4، React Router، TanStack Query، Axios، Zod، React Hook Form، Zustand (فقط برای تم و toast)

## راه‌اندازی

نیازمندی: Node.js نسخه 20.19 یا بالاتر.

```bash
npm ci
cp .env.example .env     # در ویندوز: Copy-Item .env.example .env
npm run dev
```

متغیر `VITE_API_BASE_URL` آدرس API است. اسکریپت‌ها: `npm run dev`، `npm run build`، `npm run lint`.

### نکته درباره ورود (cookie)

سرور session را با cookie مدیریت می‌کند و پروژه روی دامنه‌ای دیگر اجرا می‌شود، پس cookie «سمت سوم» حساب می‌شود. اگر بعد از ورود هنوز مهمان بودید، حفاظت ردیابی Firefox (سپر کنار آدرس) را برای `localhost` خاموش کنید یا third-party cookies را در Chrome مجاز کنید. cookie را در Application ← Cookies روی دامنه‌ی سرور ببینید، نه `localhost`.

## معماری

مسیر داده:

```
کامپوننت ← hook (src/queries) ← service (src/services) ← request (src/api/client)
```

- کامپوننت‌ها مستقیم API صدا نمی‌زنند.
- داده سرور فقط در React Query نگهداری می‌شود (بدون state تکراری).
- خطای هر درخواست به `ApiError` تبدیل می‌شود و کاربر با Toast یا `ErrorState` باخبر می‌شود.
- پاسخ سرور در `src/api/mappers.ts` به typeهای برنامه تبدیل می‌شود.

```
src/
├── api/          Axios، ApiError، mapperها
├── components/   ui (پایه)، shared (مشترک)، layout، icons
├── features/     auth، feed، follow، notifications، profile
├── hooks/        useSession، useCurrentUser
├── lib/          queryClient
├── pages/        هر صفحه یک فایل
├── queries/      hookهای React Query و queryKeys
├── routes/       Router و گاردهای مسیر
├── schemas/      اسکیماهای Zod
├── services/     درخواست به هر endpoint
├── store/        themeStore، toastStore
├── types/        typeهای دامنه و پاسخ API
└── utils/
```

### تم

رنگ‌ها فقط به‌صورت token (`bg-bg`، `text-content`، `border-border`، ...) استفاده می‌شوند و با کلاس `dark` روی `<html>` عوض می‌شوند.

## قراردادهای Git

شاخه‌های `main` (نسخه تحویلی) و `dev` (یکپارچه‌سازی)، هر کار یک شاخه `feature/...` و Pull Request با بازبینی. پیام commit به‌صورت `feat:`، `fix:`، `refactor:`، `chore:`. روی هر PR دستورهای `npm run lint` و `npm run build` اجرا می‌شود (GitHub Actions).

## محدودیت‌های شناخته‌شده

- فیلد `image` در API فقط شناسه است و آدرس عکس مشخص نیست؛ به‌جای عکس، حرف اول نام نمایش داده می‌شود.
- `username` از بخش قبل از `@` ایمیل ساخته می‌شود (API فیلد username ندارد).
- لایک پست خود کاربر توسط سرور پذیرفته نمی‌شود و دکمه برایش غیرفعال است.
- اعلان‌ها به ساخته شدن آن‌ها توسط سرور وابسته است.

## تیم

- [Sajjad-008] (سرگروه): لایه API، session، Router، Layout، Navbar
- [fatemehheydarid]: احراز هویت
- [hastiheshmatian]: پست‌ها
- [jayrq]: اعلان‌ها، Dialog
- [mahdimilioner]: پروفایل و Follow
- [melikaAligar]: ErrorState، Toast، Who to Follow، حالت‌های Loading
