import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Geolocation } from '@capacitor/geolocation';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    location: null,
    preferences: [],
    allergies: [],
  });

  const getCurrentLocation = async () => {
    try {
      const position = await Geolocation.getCurrentPosition();
      setFormData({
        ...formData,
        location: {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
      });
      alert('تم تحديد موقعك بنجاح!');
    } catch (error) {
      console.error('Error getting location:', error);
      alert('فشل تحديد الموقع. يمكنك تخطي هذه الخطوة.');
    }
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      alert('يرجى إدخال اسمك');
      return;
    }

    // حفظ البيانات
    localStorage.setItem('consumer_profile', JSON.stringify(formData));
    localStorage.setItem('consumer_onboarded', 'true');
    navigate('/home');
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 sm:p-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] bg-gradient-to-br from-[#E6F7FB] via-[#F0FAFC] to-[#E6F7FB] relative overflow-hidden transition-colors duration-300">
      {/* Background Effects - بسيطة وناعمة */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#429EBD]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-[#429EBD]/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-sm w-full bg-white rounded-2xl p-6 mx-auto relative z-10 shadow-md">
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[#053F5C] mb-2">
              {step === 1 ? 'مرحباً!' : step === 2 ? 'موقعك' : 'جاهز للبدء'}
            </h2>
            <p className="text-sm text-[#429EBD] font-medium">
              {step === 1 ? 'ابدأ رحلتك معنا' : step === 2 ? 'للعروض القريبة منك' : 'كل شيء جاهز!'}
            </p>
          </div>

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-[#053F5C] mb-2 text-sm font-semibold">ما اسمك؟</label>
                <input
                  type="text"
                  placeholder="أدخل اسمك"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#429EBD]/40 bg-[#9FE7F5]/20 text-[#053F5C] font-medium placeholder:text-[#429EBD]/50 focus:outline-none focus:ring-2 focus:ring-[#429EBD]/30 focus:border-[#429EBD] text-base"
                />
              </div>
              <button
                onClick={() => {
                  if (formData.name.trim()) {
                    setStep(2);
                  } else {
                    alert('يرجى إدخال اسمك');
                  }
                }}
                className="w-full px-6 py-3.5 rounded-xl font-semibold text-base bg-gradient-to-r from-[#429EBD] to-[#2E7A94] text-white shadow-sm hover:shadow-md active:scale-[0.97] min-h-[48px]"
              >
                التالي
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-[#429EBD] text-center text-sm font-medium">
                لتقديم أفضل العروض القريبة منك، نحتاج لموقعك
              </p>
              <button
                onClick={getCurrentLocation}
                className="w-full px-6 py-3.5 rounded-xl font-semibold text-base bg-gradient-to-r from-[#429EBD] to-[#2E7A94] text-white shadow-sm hover:shadow-md active:scale-[0.97] min-h-[48px]"
              >
                استخدام موقعي الحالي
              </button>
              <button
                onClick={() => setStep(3)}
                className="w-full px-6 py-3.5 rounded-xl font-medium text-base bg-[#9FE7F5]/30 border border-[#429EBD]/30 text-[#053F5C] hover:bg-[#9FE7F5]/40 active:scale-[0.97] min-h-[48px]"
              >
                تخطي
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-[#429EBD] text-center text-sm font-medium">
                كل شيء جاهز! يمكنك البدء الآن
              </p>
              <button
                onClick={handleSubmit}
                className="w-full px-6 py-3.5 rounded-xl font-semibold text-base bg-gradient-to-r from-[#429EBD] to-[#2E7A94] text-white shadow-sm hover:shadow-md active:scale-[0.97] min-h-[48px]"
              >
                ابدأ الاستخدام
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

