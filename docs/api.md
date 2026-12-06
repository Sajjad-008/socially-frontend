# مرجع API

آدرس پایه: https://socially-nextjs-six.vercel.app
احراز هویت: cookie (better-auth) → درخواست‌ها با withCredentials
قالب پاسخ: { message, success, data? }

## Authentication

- GET /api/authentication/session → 200 {data:{session,user}} | 404 (مهمان)
- POST /api/authentication/register {name,email,password} → 201 {data:{token,user}} و بعدش خودکار وارد می‌شود
- POST /api/authentication/login {email,password} → 200؛ ایمیل نامعتبر 400 {error:{email:{errors:[..]}}}؛ رمز غلط 500 {error:"Invalid email or password"}
- POST /api/authentication/logout → 200

## Posts

- GET /api/posts → data: [{id,authorId,content,image,createdAt,author:{name,email,image},likes:[{userId}],comments:[{id,content,createdAt,author}],_count:{likes,comments}}] (مهمان هم می‌تواند)
- POST /api/posts {content} → 201 data: پست خام (بدون author و likes)
- DELETE /api/posts/:id → فقط نویسنده
- PATCH /api/posts/:id → لایک/آنلایک. پاسخ بدون data. لایک پست خود 401
- POST /api/posts/:id/comment {content} → 201، بدون data

## Users

- GET /api/users/:username/profile → data: {id,name,email,image,bio,location,website,createdAt,_count:{followers,followings,posts},followers:[]}
- GET /api/users/:id → کاربر (بدون posts و followers)
- GET /api/users/:id/posts → data: [...]
- GET /api/users/:id/likes → data: [...]
- PATCH /api/users/:id → Follow/Unfollow. پاسخ بدون data
- PUT /api/users/:id {name,bio,location,website} → پاسخ بدون data
- GET /api/users/recommend → فقط واردشده (مهمان 401)

## Notifications (فقط واردشده)

- GET /api/notifications → data: [] (تا الان خالی دیده شده؛ شکل آیتم نامعلوم)
- PATCH /api/notifications {ids:[...]} → علامت‌گذاری خوانده شده

## نکات

- username = بخش قبل از @ ایمیل (مثلاً scdacac)
- پیام خطا: در فیلد error (رشته یا آبجکت Zod) یا message
- user.image و post.image فقط uuid هستند، نه آدرس
