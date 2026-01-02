// إعداد Supabase
const SUPABASE_URL = "https://krezxsjzriricephhmsc.supabase.co";
const SUPABASE_KEY = "sb_publishable_O7dSdUG4sTb9zvTokcNq3g_1au2oRUH";
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let isLogin = true;

// دالة تحويل الرقم لإيميل وهمي
function formatPhoneToEmail(phone) {
    // إزالة المسافات أو الرموز الزائدة
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!cleanPhone.startsWith('+212')) {
        throw new Error("يجب أن يبدأ الرقم بـ +212");
    }
    return `user_${cleanPhone.replace('+', '')}@user.ma`;
}

// دالة التبديل بين التسجيل والدخول
function toggleForm() {
    isLogin = !isLogin;
    document.getElementById('formTitle').innerText = isLogin ? "تسجيل الدخول" : "إنشاء حساب جديد";
    document.getElementById('submitBtn').innerText = isLogin ? "دخول" : "تسجيل";
    document.getElementById('toggleText').innerHTML = isLogin ? 
        `جديد في المنصة؟ <span onclick="toggleForm()">سجل الآن</span>` : 
        `لديك حساب بالفعل؟ <span onclick="toggleForm()">سجل دخول</span>`;
}

// دالة التنبيهات
function showAlert(msg) {
    const errDiv = document.getElementById('errorMessage');
    errDiv.innerText = msg;
    errDiv.style.display = 'block';
    setTimeout(() => { errDiv.style.display = 'none'; }, 5000);
}

// المنطق الرئيسي
async function handleAuth() {
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const submitBtn = document.getElementById('submitBtn');

    if (!phone || !password) {
        showAlert("الرجاء ملء جميع الحقول");
        return;
    }

    if (password.length < 8) {
        showAlert("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
        return;
    }

    let fakeEmail;
    try {
        fakeEmail = formatPhoneToEmail(phone);
    } catch (e) {
        showAlert(e.message);
        return;
    }

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    if (isLogin) {
        // تسجيل الدخول
        const { data, error } = await supabase.auth.signInWithPassword({
            email: fakeEmail,
            password: password,
        });

        if (error) {
            showAlert("خطأ: رقم الهاتف أو كلمة المرور غير صحيحة");
        } else {
            window.location.href = "/dashboard";
        }
    } else {
        // إنشاء حساب جديد
        const { data, error } = await supabase.auth.signUp({
            email: fakeEmail,
            password: password,
            options: {
                data: { phone: phone } // تخزين الرقم في metadata للـ Trigger
            }
        });

        if (error) {
            showAlert("فشل التسجيل: " + error.message);
        } else {
            // ملاحظة: Supabase قد يطلب تأكيد الإيميل حسب إعدادات مشروعك
            // لتعطيل ذلك: Go to Authentication -> Providers -> Email -> Disable "Confirm email"
            if (data.user) {
                window.location.href = "/dashboard";
            } else {
                showAlert("تم التسجيل بنجاح، يرجى تسجيل الدخول");
                toggleForm();
            }
        }
    }
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
}
