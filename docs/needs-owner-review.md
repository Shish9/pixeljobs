# Needs owner review

Arabic, Sorani (ckb) and Badini (kmr) strings drafted by the agent. Each needs a native-speaker check before launch.
New rows are appended as tickets add strings; English is the source text. Keys that exist only in English fall back to English at runtime (#18).

## Held back until you mark them reviewed

Some strings state a rule, a payment term, a review or moderation promise, or policy text. **Until you mark one reviewed, Arabic, Sorani and Badini show the English text for it**, not the draft. The list is one array in code, `HELD_BACK_KEYS` in `src/i18n/owner-review.ts` (and `HELD_BACK_LEGAL` for the four policy pages). To mark a string reviewed, delete its line; its draft below (or in the dictionary file) is then shown. To mark everything reviewed, empty both lists. Buttons, navigation, form labels and page headings stay in their drafts.

Held-back strings that were not listed in any section below (written before this document started to list drafts):

| Key | English text |
|---|---|
| home.beforeBody | PixelJobs doesn't handle money yet. Agree on the price and how you'll pay in your messages, pay the way you both trust, and leave an honest review when the work is done. We'll tell you clearly when that changes. |
| market.paymentNote | Payment is arranged directly with the freelancer. PixelJobs does not hold or process money yet. |
| trust.payNote | PixelJobs doesn't hold payments or offer escrow yet. Agree on price and delivery in writing here before you start. |
| trust.blindNote | Reviews stay hidden until both sides have written one, or 14 days pass. Neither side can see the other's review first. |
| trust.legalDraft | Draft. This text hasn't been reviewed by a lawyer yet and may change before launch. |
| trust.privacyNote | Moderators can't read your conversations. If you report a message, they see a copy of that message only. |
| trust.reportSent | Thanks. A moderator will look at it. The other person isn't told who reported. |
| trust.reviewBodyHint | Optional. Be specific and fair. Reviews can't be edited later. |
| trust.reviewSaved | Thanks. Your review appears when the other person reviews too, or after 14 days. |

Policy pages held back (all four, in all three languages): `guidelines`, `terms`, `privacy`, `safety` in `src/content/legal`. A lawyer should review the English first.

## #17: Employer and Job seeker modes

Key | Language | Text
--- | --- | ---
onboarding.roleEmployer | ar | أريد نشر وظائف
onboarding.roleEmployerBody | ar | انشر فرص العمل. يراجع فريقنا كل وظيفة قبل ظهورها.
onboarding.roleJobSeeker | ar | أبحث عن وظيفة
onboarding.roleJobSeekerBody | ar | تصفّح فرص العمل واحفظ ما يعجبك.
onboarding.rolesHint (changed) | ar | اختر واحدًا أو أكثر.
onboarding.roleEmployer | ckb | دەمەوێت هەلی کار بڵاوبکەمەوە
onboarding.roleEmployerBody | ckb | هەلی کار بڵاوبکەرەوە. تیمەکەمان هەر یەکێکیان پێداچوونەوەی بۆ دەکات پێش ئەوەی دەربکەوێت.
onboarding.roleJobSeeker | ckb | بەدوای کاردا دەگەڕێم
onboarding.roleJobSeekerBody | ckb | هەلەکانی کار بپشکنە و ئەوانەی بەدڵتن هەڵیانبگرە.
onboarding.rolesHint (changed) | ckb | یەک یان زیاتر هەڵبژێرە.
onboarding.roleEmployer | kmr | دڤێت هەلا کاری بەلاڤ بکەم
onboarding.roleEmployerBody | kmr | هەلێن کاری بەلاڤ بکە. تیما مە هەر ئێکێ پێداچوون بۆ دکەت بەری دیار ببیت.
onboarding.roleJobSeeker | kmr | ل دووڤ کاری دگەڕیم
onboarding.roleJobSeekerBody | kmr | هەلێن کاری ببینە و ئەوێن تە حەز ژێ دکەن هەلبگرە.
onboarding.rolesHint (changed) | kmr | ئێک یان پتر هەلبژێرە.

## #19: Employers post Jobs

Key | Language | Text
--- | --- | ---
jobs.subtitle | ar | وظائف ينشرها أصحاب العمل في العراق وكردستان. يراجع فريقنا كل وظيفة قبل عرضها، لكن لا يمكننا ضمان موثوقية أي صاحب عمل.
jobs.subtitle | ckb | ئەو هەلی کارانەی خاوەنکارەکان لە عێراق و کوردستان بڵاویان دەکەنەوە. ستاف هەموو هەلێک دەبینێت پێش ئەوەی پیشان بدرێت، بەڵام ناتوانین بەڵێن بدەین کە هیچ خاوەنکارێک متمانەپێکراوە.
jobs.subtitle | kmr | هەلێن کاری یێن خودانکار ل عیراقێ و کوردستانێ بەلاڤ دکەن. ستاف هەر هەلەکێ دبینیت بەری هێتە نیشاندان، بەلێ ئەم نەشێین پشتڕاستیێ بدەین کو چ خودانکار جهێ باوەرییە.
jobs.apply | ar | قدّم
jobs.apply | ckb | پێشکەش بکە
jobs.apply | kmr | پێشکێش بکە
jobs.applyNote | ar | يتم التقديم خارج PixelJobs، مباشرةً مع صاحب العمل.
jobs.applyNote | ckb | پێشکەشکردن لە دەرەوەی PixelJobs و راستەوخۆ لەگەڵ خاوەنکار دەکرێت.
jobs.applyNote | kmr | پێشکێشکرن ل دەرڤەی PixelJobs و راستەوخۆ دگەل خودانکاری دهێتە کرن.
jobs.contactTitle | ar | تواصل مع صاحب العمل
jobs.contactTitle | ckb | پەیوەندی بە خاوەنکارەوە بکە
jobs.contactTitle | kmr | پەیوەندیێ ب خودانکاری ڤە بکە
jobs.endsOn | ar | تنتهي {date}
jobs.endsOn | ckb | دادەخرێت {date}
jobs.endsOn | kmr | دهێتە گرتن {date}
jobs.salaryRange | ar | {min} – {max} دينار
jobs.salaryRange | ckb | {min} – {max} دینار
jobs.salaryRange | kmr | {min} – {max} دینار
jobs.safetyTitle | ar | ابقَ آمنًا
jobs.safetyTitle | ckb | ئاگادار بە
jobs.safetyTitle | kmr | ئاگەهدار بە
jobs.safety1 | ar | لا تدفع أبدًا مقابل التقديم على وظيفة أو مقابل تدريب أو معدات أو تأمين.
jobs.safety1 | ckb | هەرگیز پارە مەدە بۆ پێشکەشکردن بۆ کار، یان بۆ ڕاهێنان و پیداویستی و بارمتە.
jobs.safety1 | kmr | چ جاران پارە نەدە بۆ پێشکێشکرنا کاری یان بۆ راهێنان و پێدڤی و بارمتە.
jobs.safety2 | ar | قبل مشاركة وثائقك الشخصية، تحدّث عبر مكالمة فيديو أو قابل صاحب العمل في مكان عام.
jobs.safety2 | ckb | پێش ئەوەی بەڵگەنامەی کەسیت بدەیت، بە ڤیدیۆکۆڵ قسە بکە یان لە شوێنێکی گشتی کۆببەوە.
jobs.safety2 | kmr | بەری تو بەلگەنامەیێن خۆ یێن کەسی بدەی، ب ڤیدیۆ ئاخڤتنێ بکە یان ل جهەکێ گشتی ببینە.
jobs.safety3 | ar | لا تتحقق PixelJobs من هوية أصحاب العمل. كن حذرًا مع العروض التي تبدو جيدة أكثر من اللازم.
jobs.safety3 | ckb | PixelJobs ناسنامەی خاوەنکارەکان پشکنین ناکات. لەگەڵ ئەو پێشنیارانەی زیاتر لە پێویست باش دەردەکەون وریا بە.
jobs.safety3 | kmr | PixelJobs ناسنامەیا خودانکاران ناپشکنیت. ل گەل ئەوان پێشنیارێن زێدە باش دیار دبن ئاگەهدار بە.
jobs.type_Full_time | ar | دوام كامل
jobs.type_Full_time | ckb | کاتی تەواو
jobs.type_Full_time | kmr | دەمێ تەمام
jobs.type_Part_time | ar | دوام جزئي
jobs.type_Part_time | ckb | کاتی بەشی
jobs.type_Part_time | kmr | دەمێ بەش
jobs.type_Contract | ar | عقد
jobs.type_Contract | ckb | گرێبەست
jobs.type_Contract | kmr | گرێبەست
jobs.type_Freelance | ar | عمل حر
jobs.type_Freelance | ckb | فریلانس
jobs.type_Freelance | kmr | فریلانس
jobs.navJobs | ar | وظائفي
jobs.navJobs | ckb | هەلەکانی کارم
jobs.navJobs | kmr | هەلێن من یێن کاری
jobs.newJob | ar | انشر وظيفة
jobs.newJob | ckb | هەلی کار بڵاوبکەرەوە
jobs.newJob | kmr | هەلەکا کاری بەلاڤ بکە
jobs.editJob | ar | تعديل الوظيفة
jobs.editJob | ckb | دەستکاریکردنی هەلی کار
jobs.editJob | kmr | هەلا کاری دەستکاری بکە
jobs.dashIntro | ar | الوظائف التي نشرتها. يراجع فريقنا كل وظيفة قبل ظهورها في لوحة الوظائف.
jobs.dashIntro | ckb | ئەو هەلانەی تۆ بڵاوت کردوونەتەوە. ستاف هەریەکێک دەبینێت پێش ئەوەی لە تەختەی هەلی کار دەربکەوێت.
jobs.dashIntro | kmr | ئەو هەلێن تە بەلاڤکرین. ستاف هەر یەکێ دبینیت بەری ل تەختێ هەلێن کاری دیار بیت.
jobs.dashEmpty | ar | لم تنشر أي وظيفة بعد.
jobs.dashEmpty | ckb | هێشتا هیچ هەلێکی کارت بڵاو نەکردووەتەوە.
jobs.dashEmpty | kmr | تە هێشتا چ هەلێن کاری بەلاڤ نەکرینە.
jobs.employerOnly | ar | فعّل خيار التوظيف من الإعدادات لتتمكن من نشر وظائف.
jobs.employerOnly | ckb | لە ڕێکخستنەکان «دامەزراندن» بکەرەوە بۆ ئەوەی بتوانیت هەلی کار بڵاوبکەیتەوە.
jobs.employerOnly | kmr | ل رێکخستنان «دامەزراندن» ڤەکە دا بشێی هەلێن کاری بەلاڤ بکەی.
jobs.fTitle | ar | المسمى الوظيفي
jobs.fTitle | ckb | ناونیشانی کار
jobs.fTitle | kmr | ناڤێ کاری
jobs.fCompany | ar | الشركة أو الجهة
jobs.fCompany | ckb | کۆمپانیا یان دامەزراوە
jobs.fCompany | kmr | کۆمپانیا یان دامەزراوە
jobs.fCompanyHint | ar | اتركه فارغًا لاستخدام اسم ملفك الشخصي.
jobs.fCompanyHint | ckb | بەتاڵی بهێڵەرەوە بۆ بەکارهێنانی ناوی پرۆفایلت.
jobs.fCompanyHint | kmr | ڤالا بهێلە دا ناڤێ پرۆفایلا تە بهێتە بکارئینان.
jobs.fCity | ar | المدينة
jobs.fCity | ckb | شار
jobs.fCity | kmr | باژێر
jobs.fCategory | ar | التصنيف
jobs.fCategory | ckb | بەش
jobs.fCategory | kmr | پشک
jobs.fType | ar | نوع التوظيف
jobs.fType | ckb | جۆری کار
jobs.fType | kmr | جۆرێ کاری
jobs.fDescription | ar | الوصف
jobs.fDescription | ckb | وەسف
jobs.fDescription | kmr | ڤەگوتن
jobs.fDescriptionHint | ar | طبيعة العمل ومن تبحث عنه وكيفية التقديم. 50 حرفًا على الأقل.
jobs.fDescriptionHint | ckb | کارەکە چییە، بەدوای کێدا دەگەڕێیت و چۆن پێشکەش بکرێت. بەلایەنی کەمەوە 50 پیت.
jobs.fDescriptionHint | kmr | کار چیە، تو دێ ل کێ گەریی و چاوا پێشکێش بکەن. نەلایەنێ کێم 50 پیت.
jobs.fApplyUrl | ar | رابط التقديم
jobs.fApplyUrl | ckb | بەستەری پێشکەشکردن
jobs.fApplyUrl | kmr | بەستەرا پێشکێشکرنێ
jobs.fPhone | ar | رقم الهاتف أو واتساب
jobs.fPhone | ckb | ژمارەی تەلەفۆن یان واتسئاپ
jobs.fPhone | kmr | ژمارا تەلەفۆنێ یان واتسئاپ
jobs.fContactHint | ar | أضف رابط تقديم أو رقم هاتف أو واتساب، أو كليهما.
jobs.fContactHint | ckb | بەستەری پێشکەشکردن، یان ژمارەی تەلەفۆن/واتسئاپ، یان هەردووکیان زیاد بکە.
jobs.fContactHint | kmr | بەستەرا پێشکێشکرنێ، یان ژمارا تەلەفۆن/واتسئاپ، یان هەردووکان زێدە بکە.
jobs.fSalaryMin | ar | الراتب من (دينار)
jobs.fSalaryMin | ckb | مووچە لە (دینار)
jobs.fSalaryMin | kmr | مووچە ژ (دینار)
jobs.fSalaryMax | ar | الراتب إلى (دينار)
jobs.fSalaryMax | ckb | مووچە تا (دینار)
jobs.fSalaryMax | kmr | مووچە تا (دینار)
jobs.acceptRules | ar | أوافق على قواعد نشر الوظائف: لن أطلب من المتقدمين أي مبلغ مالي، وكل ما في هذه الوظيفة صحيح.
jobs.acceptRules | ckb | ڕازیم بە ڕێساکانی بڵاوکردنەوەی هەلی کار: داوای پارە لە پێشکەشکارەکان ناکەم و هەموو وردەکارییەکانی ئەم هەلە ڕاستن.
jobs.acceptRules | kmr | ئەز رازیمە ب یاساێن بەلاڤکرنا هەلێن کاری: ئەز داخوازا پارەی ژ پێشکێشکاران ناکەم و هەمی وردەکاری د ڤێ هەلێ دا ڕاستن.
jobs.submit | ar | أرسل للمراجعة
jobs.submit | ckb | بنێرە بۆ پێداچوونەوە
jobs.submit | kmr | بۆ پێداچوونێ بنێرە
jobs.reviewNote | ar | يراجع فريقنا كل وظيفة قبل نشرها. تعديل وظيفة منشورة يعيدها إلى المراجعة.
jobs.reviewNote | ckb | ستاف هەر هەلێک دەبینێت پێش بڵاوبوونەوەی. گۆڕینی هەلێکی بڵاوکراوە دەیگەڕێنێتەوە بۆ پێداچوونەوە.
jobs.reviewNote | kmr | ستاف هەر هەلەکێ دبینیت بەری بهێتە بەلاڤکرن. گوهارتنا هەلەکا بەلاڤکری دزڤرینیتە پێداچوونێ.
jobs.st_pending_review | ar | بانتظار المراجعة
jobs.st_pending_review | ckb | چاوەڕێی پێداچوونەوەیە
jobs.st_pending_review | kmr | چاڤەرێی پێداچوونێیە
jobs.st_published | ar | منشورة
jobs.st_published | ckb | بڵاوکراوەتەوە
jobs.st_published | kmr | هاتیە بەلاڤکرن
jobs.st_rejected | ar | مرفوضة
jobs.st_rejected | ckb | ڕەتکراوەتەوە
jobs.st_rejected | kmr | هاتیە رەتکرن
jobs.st_suspended | ar | مخفية من الفريق
jobs.st_suspended | ckb | لەلایەن ستافەوە شاردراوەتەوە
jobs.st_suspended | kmr | ژ لایێ ستافی ڤە هاتیە ڤەشارتن
jobs.st_archived | ar | مغلقة
jobs.st_archived | ckb | داخراوە
jobs.st_archived | kmr | هاتیە گرتن
jobs.st_expired | ar | منتهية
jobs.st_expired | ckb | بەسەرچووە
jobs.st_expired | kmr | بسەرچوویە
jobs.rejectedReason | ar | سبب الرفض من الفريق: {reason}
jobs.rejectedReason | ckb | هۆکاری ستاف: {reason}
jobs.rejectedReason | kmr | ئەگەرێ ستافی: {reason}
jobs.edit | ar | تعديل
jobs.edit | ckb | دەستکاری
jobs.edit | kmr | دەستکاری
jobs.close | ar | إغلاق الوظيفة
jobs.close | ckb | داخستنی هەلی کار
jobs.close | kmr | هەلێ بگرە
jobs.reopen | ar | إعادة فتح
jobs.reopen | ckb | کردنەوەی دووبارە
jobs.reopen | kmr | دووبارە ڤەکە
jobs.renew | ar | تجديد لمدة 30 يومًا
jobs.renew | ckb | نوێکردنەوە بۆ 30 ڕۆژ
jobs.renew | kmr | بۆ 30 رۆژان نوی بکە
jobs.renewTooEarly | ar | ما زالت هذه الوظيفة أمامها أكثر من 7 أيام. يمكنك تجديدها قرب نهايتها.
jobs.renewTooEarly | ckb | ئەم هەلە هێشتا زیاتر لە 7 ڕۆژی ماوە. دەتوانیت نزیک کۆتایی نوێی بکەیتەوە.
jobs.renewTooEarly | kmr | ئەڤ هەلە هێشتا زێدەتر ژ 7 رۆژان ماوە. تو دشێی نێزیکی دووماهیکێ نوی بکەی.
jobs.view | ar | عرض
jobs.view | ckb | بینین
jobs.view | kmr | ببینە
jobs.adminTab | ar | الوظائف
jobs.adminTab | ckb | هەلی کار
jobs.adminTab | kmr | هەلێن کاری
jobs.queueTitle | ar | وظائف بانتظار المراجعة
jobs.queueTitle | ckb | هەلی کارە چاوەڕێکراوەکان
jobs.queueTitle | kmr | هەلێن چاڤەرێی پێداچوونێ
jobs.queueEmpty | ar | لا توجد وظائف بانتظار المراجعة.
jobs.queueEmpty | ckb | هیچ هەلێک چاوەڕێی پێداچوونەوە نییە.
jobs.queueEmpty | kmr | چ هەل چاڤەرێی پێداچوونێ نینن.
jobs.queueIntro | ar | الموافقة تنشر الوظيفة لمدة 30 يومًا. الرفض يحتاج إلى سبب يستطيع صاحب العمل العمل به.
jobs.queueIntro | ckb | پەسەندکردن بۆ 30 ڕۆژ بڵاوی دەکاتەوە. ڕەتکردنەوە پێویستی بە هۆکارێک هەیە کە خاوەنکار بتوانێت کاری پێ بکات.
jobs.queueIntro | kmr | پەسەندکرن بۆ 30 رۆژان بەلاڤ دکەت. رەتکرن پێدڤی ب ئەگەرەکێ هەیە یێ خودانکار پێ بکەت.
jobs.approve | ar | موافقة
jobs.approve | ckb | پەسەند بکە
jobs.approve | kmr | پەسەند بکە
jobs.reject | ar | رفض
jobs.reject | ckb | ڕەت بکەرەوە
jobs.reject | kmr | رەت بکە
jobs.reasonField | ar | السبب
jobs.reasonField | ckb | هۆکار
jobs.reasonField | kmr | ئەگەر
jobs.reasonRequired | ar | اكتب سببًا ليتمكن صاحب العمل من تصحيح الوظيفة.
jobs.reasonRequired | ckb | هۆکارێک بنووسە بۆ ئەوەی خاوەنکار بتوانێت هەلەکە ڕاست بکاتەوە.
jobs.reasonRequired | kmr | ئەگەرەکێ بنڤێسە دا خودانکار بشێت هەلێ راست بکەت.
jobs.postedBy | ar | نشرها {name}
jobs.postedBy | ckb | بڵاوکەرەوە: {name}
jobs.postedBy | kmr | بەلاڤکەر: {name}
jobs.earlier | ar | وظائف سابقة مرفوضة أو مخفية: {count}
jobs.earlier | ckb | هەلە ڕەتکراو یان شاراوەکانی پێشوو: {count}
jobs.earlier | kmr | هەلێن بەری نوکە یێن رەتکری یان ڤەشارتی: {count}
validation.contactRequired | ar | أضف رابط تقديم أو رقم هاتف أو واتساب.
validation.contactRequired | ckb | بەستەری پێشکەشکردن یان ژمارەی تەلەفۆن/واتسئاپ زیاد بکە.
validation.contactRequired | kmr | بەستەرا پێشکێشکرنێ یان ژمارا تەلەفۆن/واتسئاپ زێدە بکە.
validation.rulesRequired | ar | وافق على القواعد لنشر وظيفة.
validation.rulesRequired | ckb | ڕێساکان پەسەند بکە بۆ بڵاوکردنەوەی هەلی کار.
validation.rulesRequired | kmr | یاسایان پەسەند بکە دا هەلەکا کاری بەلاڤ بکەی.
validation.salaryBoth | ar | املأ طرفي الراتب أو اتركهما فارغين.
validation.salaryBoth | ckb | هەردوو لایەنی مووچە پڕ بکەرەوە، یان هەردووکی بەتاڵ بهێڵەرەوە.
validation.salaryBoth | kmr | هەردوو لایێن مووچێ ڤەگرە، یان هەردوویان ڤالا بهێلە.
validation.phone | ar | أدخل رقم هاتف أو واتساب صحيحًا، مثل 0750 123 4567.
validation.phone | ckb | ژمارەیەکی دروستی تەلەفۆن یان واتسئاپ بنووسە، وەک 0750 123 4567.
validation.phone | kmr | ژمارەکا دروست یا تەلەفۆنێ یان واتسئاپ بنڤێسە، وەک 0750 123 4567.

## #20: Staff post sourced Jobs

Key | Language | Text
--- | --- | ---
jobs.sourcedBy | ar | نشرتها PixelJobs، المصدر: {source}
jobs.sourcedBy | ckb | بڵاوکراوەتەوە لەلایەن PixelJobs، سەرچاوە: {source}
jobs.sourcedBy | kmr | هاتیە بەلاڤکرن ژ لایێ PixelJobs، ژێدەر: {source}
jobs.sourcedTitle | ar | انشر وظيفة وُجدت في مكان آخر
jobs.sourcedTitle | ckb | هەلی کارێک بڵاوبکەرەوە کە لە شوێنێکی تر دۆزراوەتەوە
jobs.sourcedTitle | kmr | هەلەکا کاری بەلاڤ بکە یا ل جهەکێ دی هاتیە دیتن
jobs.sourcedIntro | ar | للوظائف التي وجدتها PixelJobs في موقع أو مجموعة أخرى. تُنشر فورًا وتُظهر دائمًا مصدرها.
jobs.sourcedIntro | ckb | بۆ ئەو هەلانەی PixelJobs لە ماڵپەڕ یان گرووپێکی تر دۆزیویەتەوە. یەکسەر بڵاو دەبێتەوە و هەمیشە سەرچاوەکەی پیشان دەدات.
jobs.sourcedIntro | kmr | بۆ وان هەلێن PixelJobs ل ماڵپەڕ یان گرووپەکا دی دیتین. یەکسەر دهێتە بەلاڤکرن و هەردەم ژێدەرێ خۆ نیشان ددەت.
jobs.fSourceName | ar | اسم المصدر
jobs.fSourceName | ckb | ناوی سەرچاوە
jobs.fSourceName | kmr | ناڤێ ژێدەری
jobs.fSourceUrl | ar | رابط المصدر
jobs.fSourceUrl | ckb | بەستەری سەرچاوە
jobs.fSourceUrl | kmr | بەستەرا ژێدەری
jobs.fSourceHint | ar | أين نُشرت الوظيفة، مثل صفحة شركة أو مجموعة وظائف.
jobs.fSourceHint | ckb | هەلەکە لە کوێ بڵاوکرابووەوە، بۆ نموونە پەڕەی کۆمپانیایەک یان گرووپێکی کار.
jobs.fSourceHint | kmr | هەل ل کیرێ هاتبوو بەلاڤکرن، بۆ نموونە پەرێ کۆمپانیایەکێ یان گرووپەکا کاری.
jobs.postSourced | ar | انشر الوظيفة
jobs.postSourced | ckb | بڵاوی بکەرەوە
jobs.postSourced | kmr | بەلاڤ بکە
jobs.sourcedPosted | ar | الوظيفة منشورة الآن.
jobs.sourcedPosted | ckb | هەلەکە ئێستا بڵاوکراوەتەوە.
jobs.sourcedPosted | kmr | هەل نوکە هاتیە بەلاڤکرن.
jobs.sourcedList | ar | وظائف من مصادر أخرى
jobs.sourcedList | ckb | هەلەکانی سەرچاوەکانی تر
jobs.sourcedList | kmr | هەلێن ژ ژێدەرێن دی
jobs.sourcedEmpty | ar | لم تُنشر بعد أي وظيفة من مصادر أخرى.
jobs.sourcedEmpty | ckb | هێشتا هیچ هەلێک لە سەرچاوەکانی ترەوە بڵاو نەکراوەتەوە.
jobs.sourcedEmpty | kmr | هێشتا چ هەل ژ ژێدەرێن دی نەهاتینە بەلاڤکرن.
jobs.hide | ar | إخفاء
jobs.hide | ckb | شاردنەوە
jobs.hide | kmr | ڤەشێرە
jobs.restore | ar | استعادة
jobs.restore | ckb | گەڕاندنەوە
jobs.restore | kmr | ڤەگەڕینە
validation.sourceName | ar | أضف اسم المصدر.
validation.sourceName | ckb | ناوی سەرچاوەکە زیاد بکە.
validation.sourceName | kmr | ناڤێ ژێدەری زێدە بکە.

trust.target_job | ar | وظيفة
trust.target_job | ckb | هەلی کار
trust.target_job | kmr | هەلا کاری
trust.act_approve | ar | موافقة
trust.act_approve | ckb | پەسەندکردن
trust.act_approve | kmr | پەسەندکرن
trust.act_reject | ar | رفض
trust.act_reject | ckb | ڕەتکردنەوە
trust.act_reject | kmr | ڕەتکرن
trust.act_post_sourced | ar | نشر وظيفة من مصدر آخر
trust.act_post_sourced | ckb | هەلێکی سەرچاوەیەکی تری بڵاوکردەوە
trust.act_post_sourced | kmr | هەلەکا ژ ژێدەرەکێ دی بەلاڤکر
trust.act_auto_hide | ar | إخفاء تلقائي
trust.act_auto_hide | ckb | بە شێوەی خۆکار شاردرایەوە
trust.act_auto_hide | kmr | ب شێوەیەکێ خۆکار هاتە ڤەشارتن
trust.act_keep_hidden | ar | إبقاؤها مخفية
trust.act_keep_hidden | ckb | با شاراوە بمێنێتەوە
trust.act_keep_hidden | kmr | بلا ڤەشارتی بمینیت
trust.system | ar | PixelJobs (تلقائي)
trust.system | ckb | PixelJobs (خۆکار)
trust.system | kmr | PixelJobs (خۆکار)
jobs.hiddenTitle | ar | وظائف مخفية
jobs.hiddenTitle | ckb | هەلە شاراوەکان
jobs.hiddenTitle | kmr | هەلێن ڤەشارتی
jobs.hiddenIntro | ar | وظائف أخفاها فريق الإشراف، أو أُخفيت تلقائياً بعد أن أبلغ عنها 3 أعضاء مختلفين. استعادتها تجعلها عامة مجدداً وتُسجَّل.
jobs.hiddenIntro | ckb | ئەو هەلانەی ستاف شاردوویانەتەوە، یان دوای ئەوەی 3 ئەندامی جیاواز ڕاپۆرتیان کرد بە خۆکار شاردرانەوە. گەڕاندنەوە دیسان گشتییان دەکات و تۆمار دەکرێت.
jobs.hiddenIntro | kmr | ئەو هەلێن ستافی ڤەشارتین، یان پشتی 3 ئەندامێن جودا ڕاپۆرت کرین ب خۆکاری هاتینە ڤەشارتن. زڤراندن دیسا وان گشتی دکەت و دهێتە تۆمارکرن.
jobs.hiddenEmpty | ar | لا توجد وظائف مخفية.
jobs.hiddenEmpty | ckb | هیچ هەلێکی شاراوە نییە.
jobs.hiddenEmpty | kmr | چ هەلێن ڤەشارتی نینن.
nav.freelance | ar | عمل حر
nav.freelance | ckb | فریلانس
nav.freelance | kmr | فریلانس
nav.browseJobs | ar | تصفح الوظائف
nav.browseJobs | ckb | گەڕان بەدوای هەلەکان
nav.browseJobs | kmr | هەلان ببینە
home.freelanceBody | ar | استأجر مستقلين محليين لخدمات بسعر ثابت، أو انشر مشروعاً واستقبل العروض. الأسعار بالدينار العراقي.
home.freelanceBody | ckb | فریلانسەری ناوخۆیی بۆ خزمەتگوزاری بە نرخی جێگیر بگرە، یان پڕۆژەیەک بڵاو بکەرەوە و پێشنیار وەربگرە. نرخەکان بە دیناری عێراقین.
home.freelanceBody | kmr | فریلانسەرێن ناڤخۆیی بۆ خزمەتگوزاریێن ب بەهایەکێ جێگیر بگرە، یان پرۆژەیەکێ بەلاڤ بکە و پێشنیاران وەربگرە. بها ب دیناری عیراقینە.
home.jobsBody | ar | تصفح وظائف من أصحاب عمل في العراق وكردستان، أو انشر وظيفة إن كنت توظّف. يراجع فريقنا كل وظيفة قبل عرضها. وتتقدّم لصاحب العمل مباشرة.
home.jobsBody | ckb | هەلی کار لە خاوەنکارانی عێراق و کوردستان ببینە، یان ئەگەر کارمەند دەگریت هەلێک بڵاو بکەرەوە. ستاف هەر هەلێک پێش لیستکردن دەبینێت. ڕاستەوخۆ بۆ خاوەنکار داوا دەکەیت.
home.jobsBody | kmr | هەلێن کاری ژ خودان کارێن عیراق و کوردستانێ ببینە، یان ئەگەر کارمەندان وەردگری هەلەکێ بەلاڤ بکە. ستاف هەر هەلەکێ بەری لیستکرنێ دبینیت. تو ڕاستەوخۆ داخوازیێ ل خودان کار دکەی.
jobs.filterLabel | ar | تصفية الوظائف
jobs.filterLabel | ckb | پاڵاوتنی هەلەکان
jobs.filterLabel | kmr | فلتەرکرنا هەلان
jobs.filterAny | ar | الكل
jobs.filterAny | ckb | هەموو
jobs.filterAny | kmr | هەمی
jobs.filterShow | ar | عرض الوظائف
jobs.filterShow | ckb | پیشاندانی هەلەکان
jobs.filterShow | kmr | هەلان نیشان بدە
jobs.filterClear | ar | مسح التصفية
jobs.filterClear | ckb | پاککردنەوەی پاڵاوتن
jobs.filterClear | kmr | فلتەران پاقژ بکە
jobs.save | ar | حفظ الوظيفة
jobs.save | ckb | پاشەکەوتکردنی هەل
jobs.save | kmr | هەلێ پاشەکەفت بکە
jobs.saved | ar | محفوظة
jobs.saved | ckb | پاشەکەوتکراوە
jobs.saved | kmr | هاتیە پاشەکەفتکرن
jobs.needJobSeeker | ar | فعّل وضع الباحث عن عمل لحفظ الوظائف
jobs.needJobSeeker | ckb | دۆخی گەڕان بەدوای کار چالاک بکە بۆ پاشەکەوتکردنی هەلەکان
jobs.needJobSeeker | kmr | دۆخێ گەڕیان ل کار چالاک بکە دا هەلان پاشەکەفت بکەی
jobs.needJobSeekerHint | ar | يمكنك تغيير الأوضاع لاحقاً من الإعدادات.
jobs.needJobSeekerHint | ckb | دەتوانیت دۆخەکانت دواتر لە ڕێکخستنەکان بگۆڕیت.
jobs.needJobSeekerHint | kmr | تو دشێی دۆخان پاشی د ڕێکخستناندا بگوهۆڕی.
jobs.enableAndSave | ar | تفعيل وحفظ
jobs.enableAndSave | ckb | چالاککردن و پاشەکەوتکردن
jobs.enableAndSave | kmr | چالاک بکە و پاشەکەفت بکە
jobs.signInToSave | ar | سجّل الدخول لحفظ الوظائف
jobs.signInToSave | ckb | بچۆ ژوورەوە بۆ پاشەکەوتکردنی هەلەکان
jobs.signInToSave | kmr | ژ بۆ پاشەکەفتکرنا هەلان بچە ژۆر
jobs.saveUnavailable | ar | لا يمكن حفظ هذه الوظيفة لأنها لم تعد معروضة.
jobs.saveUnavailable | ckb | ناتوانرێت ئەم هەلە پاشەکەوت بکرێت چونکە چیتر لیست نەکراوە.
jobs.saveUnavailable | kmr | ئەڤ هەل ناهێتە پاشەکەفتکرن چونکی ئیدی ل لیستێ نینە.
market.savedJobs | ar | وظائف
market.savedJobs | ckb | هەلەکانی کار
market.savedJobs | kmr | هەلێن کاری
admin.makeModerator | ar | تعيين كمشرف
admin.makeModerator | ckb | بیکە بە چاودێر
admin.makeModerator | kmr | بکە چاڤدێر
admin.removeModerator | ar | إزالة صلاحية الإشراف
admin.removeModerator | ckb | لابردنی ڕۆڵی چاودێر
admin.removeModerator | kmr | ڕۆلا چاڤدێریێ ببە
admin.roleModerator | ar | مشرف
admin.roleModerator | ckb | چاودێر
admin.roleModerator | kmr | چاڤدێر
admin.roleAdmin | ar | مدير
admin.roleAdmin | ckb | بەڕێوەبەر
admin.roleAdmin | kmr | بەڕێڤەبەر
trust.act_role_grant | ar | عُيّن مشرفاً
trust.act_role_grant | ckb | کرا بە چاودێر
trust.act_role_grant | kmr | هاتە کرن چاڤدێر
trust.act_role_revoke | ar | أُزيلت صلاحية الإشراف
trust.act_role_revoke | ckb | ڕۆڵی چاودێری لابرا
trust.act_role_revoke | kmr | ڕۆلا چاڤدێریێ هاتە ڤەبرن

## #23: Guided Service request and trust details

Key | Language | Text
--- | --- | ---
market.stepOf | ar | الخطوة {n} من {total}
market.stepNeed | ar | ما تحتاجه
market.stepWhen | ar | الموعد والميزانية
market.stepReview | ar | المراجعة والإرسال
market.guidedNext | ar | التالي
market.guidedBack | ar | رجوع
market.fDeadline | ar | الموعد النهائي
market.fDeadlineHint | ar | اختياري. اتركه فارغًا إن كنت مرنًا.
market.fBudgetIqd | ar | ميزانيتك (دينار)
market.fBudgetIqdHint | ar | اختياري. ما يمكنك إنفاقه. تتفق على السعر النهائي مع المستقل.
market.reviewTitle | ar | راجع طلبك
market.reviewNotGiven | ar | غير محدد
market.briefBudget | ar | الميزانية
market.trustTitle | ar | عن هذا المستقل
market.trustMemberSince | ar | عضو منذ {date}
market.trustReviewed | ar | التعاملات المكتملة التي لها تقييم: {count}
market.trustNoReviews | ar | لا توجد تقييمات بعد.
market.trustLanguages | ar | اللغات
market.paymentGuaranteeNote | ar | الدفع بينك وبين المستقل. لا يضمنه PixelJobs.
validation.deadline | ar | اختر تاريخًا من اليوم فصاعدًا.
market.stepOf | ckb | هەنگاوی {n} لە {total}
market.stepNeed | ckb | چیت پێویستە
market.stepWhen | ckb | کۆتا کات و بودجە
market.stepReview | ckb | پێداچوونەوە و ناردن
market.guidedNext | ckb | دواتر
market.guidedBack | ckb | گەڕانەوە
market.fDeadline | ckb | کۆتا کات
market.fDeadlineHint | ckb | ئارەزوومەندانە. ئەگەر نەرمیت بەتاڵی بهێڵەرەوە.
market.fBudgetIqd | ckb | بودجەکەت (دینار)
market.fBudgetIqdHint | ckb | ئارەزوومەندانە. ئەو بڕەی دەتوانیت خەرجی بکەیت. نرخی کۆتایی لەگەڵ فریلانسەر ڕێک دەکەویت.
market.reviewTitle | ckb | داواکارییەکەت بپشکنە
market.reviewNotGiven | ckb | دیاری نەکراوە
market.briefBudget | ckb | بودجە
market.trustTitle | ckb | دەربارەی ئەم فریلانسەرە
market.trustMemberSince | ckb | ئەندام لە {date}ەوە
market.trustReviewed | ckb | ئەنگەیجمێنتە تەواوبووەکان کە هەڵسەنگاندنیان هەیە: {count}
market.trustNoReviews | ckb | هێشتا هیچ هەڵسەنگاندنێک نییە.
market.trustLanguages | ckb | زمانەکان
market.paymentGuaranteeNote | ckb | پارەدان لە نێوان تۆ و فریلانسەردایە. PixelJobs گەرەنتی ناکات.
validation.deadline | ckb | ڕێکەوتێک هەڵبژێرە کە ئەمڕۆ یان دواتر بێت.
market.stepOf | kmr | قۆناغا {n} ژ {total}
market.stepNeed | kmr | تو چ پێدڤی
market.stepWhen | kmr | دەمێ دوماهیێ و بودجە
market.stepReview | kmr | پشکنین و فرێکرن
market.guidedNext | kmr | پاشتر
market.guidedBack | kmr | ڤەگەڕیان
market.fDeadline | kmr | دەمێ دوماهیێ
market.fDeadlineHint | kmr | ئارەزوومەندانە. ئەگەر تو ب ئاسانی یی، چۆل بهێلە.
market.fBudgetIqd | kmr | بودجەیا تە (دینار)
market.fBudgetIqdHint | kmr | ئارەزوومەندانە. ئەو بڕێ تو دشێی خەرج بکەی. بهایێ دوماهیێ دگەل فریلانسەری ڕێک دکەڤی.
market.reviewTitle | kmr | داخوازیا خۆ ببینە
market.reviewNotGiven | kmr | نەهاتیە دیارکرن
market.briefBudget | kmr | بودجە
market.trustTitle | kmr | دەربارەی ڤی فریلانسەری
market.trustMemberSince | kmr | ئەندام ژ {date}
market.trustReviewed | kmr | کارێن تەمامبووی یێن هەلسەنگاندنا وان هەی: {count}
market.trustNoReviews | kmr | هێشتا چ هەلسەنگاندن نینن.
market.trustLanguages | kmr | زمان
market.paymentGuaranteeNote | kmr | پارەدان د ناڤبەرا تە و فریلانسەری دایە. PixelJobs گەرەنتیێ ناکەت.
validation.deadline | kmr | ڕێکەوتەکێ هەلبژێرە یێ ئەڤرۆ یان پاشتر.

## #25: Policy text

legal.terms sections "We do not guarantee payments", "Scam rules", "Appeals", "Verified badge" and legal.safety section "What PixelJobs can and can't do" | ar, ckb, kmr | English fallback; translate (and have a lawyer review) before launch

## #33: Light / Dark toggle

Badini (kmr) falls back to English until reviewed.

Key | Language | Text
--- | --- | ---
common.themeDark | ar | الوضع الداكن
common.themeLight | ar | الوضع الفاتح
common.themeDark | ckb | دۆخی تاریک
common.themeLight | ckb | دۆخی ڕووناک

## #34: Header and footer

Badini (kmr) falls back to English until reviewed.

Key | Language | Text
--- | --- | ---
nav.cities | ar | المدن
nav.cities | ckb | شارەکان
footer.links | ar | روابط الموقع
footer.links | ckb | بەستەرەکانی ماڵپەڕ

## #35: Home page

Badini (kmr) falls back to English for everything below. No Badini draft is shipped.

**Needs a native speaker first** (these decide the page's voice):
- Sorani sentence order: "دەگەړێم بۆ ___ لە ___" (search.need + search.in). Arabic: "أبحث عن ___ في ___".
- The Arabic and Sorani headline and sub-line (home.headline, home.sub). Headline for now: "Jobs and freelance work, from Duhok to Basra."

**Note strip.** Each claim was checked against what the app enforces, and reworded where the draft said more than the code does:
- Jobs: staff approve a Job before it is listed, and an edit by the Employer sends it back to review. Three different Members with open reports hide a Job until staff restore or dismiss (migration 20261212210000_report_jobs).
- Reviews: only after a request or project is marked complete; hidden until both sides have written one or 14 days pass (20261107215949_trust_and_safety). The draft's "we never invent any" was removed because the code cannot guarantee it.
- Payment: PixelJobs does not hold money and does not guarantee payment (same as footer.paymentsNote).

Key | Language | Text
--- | --- | ---
home.headline | ar | وظائف وعمل حر، من دهوك إلى البصرة.
home.sub | ar | أصحاب العمل ينشرون الوظائف، والمستقلون يعرضون خدماتهم، والتعامل بينكم مباشر.
home.colJobs | ar | وظائف لدى أصحاب عمل
home.colFree | ar | خدمات بسعر ثابت من مستقلين
home.offerService | ar | اعرض خدمة
home.allJobs | ar | كل الوظائف
home.allNJobs | ar | كل الوظائف ({count})
home.allServices | ar | كل الخدمات
home.allNServices | ar | كل الخدمات ({count})
home.emptyJobs | ar | لا توجد وظائف منشورة بعد.
home.emptyJobsHelp | ar | انشر أول وظيفة، أو عُد لاحقًا.
home.emptyServices | ar | لا توجد خدمات منشورة بعد.
home.emptyServicesHelp | ar | اعرض أول خدمة، أو عُد لاحقًا.
home.failedTitle | ar | تعذّر تحميل هذه القائمة.
home.failedBody | ar | حاول مرة أخرى بعد قليل.
home.retry | ar | حاول مرة أخرى
home.onlyOneJob | ar | وظيفة واحدة حتى الآن.
home.onlyOneService | ar | خدمة واحدة حتى الآن.
home.noteTitle | ar | ملاحظة عن طريقة العمل
home.note1h | ar | فريقنا يراجع كل وظيفة
home.note1 | ar | يقرأ أحد أفراد الفريق كل وظيفة قبل عرضها، ومرة أخرى إذا عدّلها صاحب العمل. وإذا بلّغ ثلاثة أعضاء مختلفين عن وظيفة، تُخفى حتى يراجعها الفريق.
home.note2h | ar | التقييمات من عمل منتهٍ
home.note2 | ar | لا يمكن كتابة تقييم إلا بعد اعتبار العمل مكتملًا. يكتب كل طرف تقييمه دون أن يرى تقييم الآخر، ويظهر التقييمان عند اكتمالهما أو بعد 14 يومًا.
home.note3h | ar | الدفع بينكما
home.note3 | ar | تدفع للمستقل، أو يدفع لك صاحب العمل، مباشرةً. لا يحتفظ PixelJobs بالمال ولا يضمن الدفع.
search.need | ar | أبحث عن
search.side | ar | ابحث في
search.sideAll | ar | الكل
search.sideJobs | ar | الوظائف
search.sideFree | ar | العمل الحر
jobs.payNotStated | ar | الراتب غير مذكور
home.headline | ckb | کار و فریلانس، لە دهۆکەوە تا بەسرە.
home.sub | ckb | خاوەنکاران کار بڵاودەکەنەوە، فریلانسەران خزمەتگوزاری پێشکەش دەکەن، و مامەڵە ڕاستەوخۆ لە نێوان خۆتاندایە.
home.colJobs | ckb | کاری کراوە لای خاوەنکاران
home.colFree | ckb | خزمەتگوزاری بە نرخی جێگیر لە فریلانسەرانەوە
home.offerService | ckb | خزمەتگوزارییەک پێشکەش بکە
home.allJobs | ckb | هەموو کارەکان
home.allNJobs | ckb | هەموو کارەکان ({count})
home.allServices | ckb | هەموو خزمەتگوزارییەکان
home.allNServices | ckb | هەموو خزمەتگوزارییەکان ({count})
home.emptyJobs | ckb | هێشتا هیچ کارێک بڵاو نەکراوەتەوە.
home.emptyJobsHelp | ckb | یەکەمیان بڵاوبکەرەوە، یان دواتر بگەڕێوە.
home.emptyServices | ckb | هێشتا هیچ خزمەتگوزارییەک بڵاو نەکراوەتەوە.
home.emptyServicesHelp | ckb | یەکەمیان پێشکەش بکە، یان دواتر بگەڕێوە.
home.failedTitle | ckb | ئەم لیستە بار نەکرا.
home.failedBody | ckb | کەمێک دواتر دووبارە هەوڵ بدەرەوە.
home.retry | ckb | دووبارە هەوڵ بدەرەوە
home.onlyOneJob | ckb | تا ئێستا تەنها یەک کار.
home.onlyOneService | ckb | تا ئێستا تەنها یەک خزمەتگوزاری.
home.noteTitle | ckb | تێبینییەک دەربارەی چۆنیەتی کارکردن
home.note1h | ckb | ستاف هەموو کارێک دەپشکنێت
home.note1 | ckb | ئەندامێکی ستاف هەموو کارێک پێش پیشاندانی دەخوێنێتەوە، و دووبارە ئەگەر خاوەنکار بیگۆڕێت. ئەگەر سێ ئەندامی جیاواز ڕاپۆرتی کارێک بکەن، دەشاردرێتەوە تا ستاف سەیری بکات.
home.note2h | ckb | هەڵسەنگاندن لە کاری تەواوبووەوە دێت
home.note2 | ckb | هەڵسەنگاندن تەنها دوای ئەوە دەنووسرێت کە کارەکە وەک تەواوبوو دیاری کرابێت. هەر لایەک هی خۆی دەنووسێت بێ ئەوەی هی ئەوی تر ببینێت. هەردووکیان کاتێک دەردەکەون کە هەردووکیان نووسراون، یان دوای ١٤ ڕۆژ.
home.note3h | ckb | پارەدان لە نێوان ئێوەدایە
home.note3 | ckb | تۆ ڕاستەوخۆ پارە دەدەیت بە فریلانسەر، یان خاوەنکار پارەت پێدەدات. PixelJobs پارە هەڵناگرێت و گەرەنتی پارەدان ناکات.
search.need | ckb | دەگەڕێم بۆ
search.side | ckb | گەڕان لە
search.sideAll | ckb | هەموو
search.sideJobs | ckb | کار
search.sideFree | ckb | فریلانس
jobs.payNotStated | ckb | مووچە دیاری نەکراوە

## #37 Jobs list and Job page

New strings in `jobs` (English is final; Arabic and Sorani are drafts for the owner to read; Badini falls back to English):

- **Empty states.** "No Jobs in {city} yet" (a city alone), "No Jobs match these filters yet" (any other filter), the help line "Jobs appear here after staff have checked them." (true: every Job is approved by staff before it is listed), and the link "Show all cities". The Sorani and Arabic city sentence puts the city inside the sentence; check the word order and the plural.
- **Job page.** Facts-list labels "Pay", "Posted", "Closes" (the end date) and the list's accessible name "About this Job".
- **Count rule.** The results line ("{count} jobs") now shows only at 10 or more Jobs, as everywhere else. Below that the page shows no number.
- **Not done here.** A friendlier page for an expired, closed or hidden Job is ticket #41.

| Key | Locale | Draft |
|---|---|---|
| jobs.emptyCity | ar | لا توجد وظائف في {city} بعد |
| jobs.emptyFiltered | ar | لا توجد وظائف تطابق هذه الفلاتر بعد |
| jobs.emptyHelp | ar | تظهر الوظائف هنا بعد أن يراجعها فريقنا. |
| jobs.allCities | ar | اعرض كل المدن |
| jobs.factPay | ar | الراتب |
| jobs.factPosted | ar | تاريخ النشر |
| jobs.factEnds | ar | تنتهي |
| jobs.factsLabel | ar | عن هذه الوظيفة |
| jobs.emptyCity | ckb | هێشتا هیچ هەلێکی کار لە {city} نییە |
| jobs.emptyFiltered | ckb | هێشتا هیچ هەلێکی کار لەگەڵ ئەم فلتەرانە ناگونجێت |
| jobs.emptyHelp | ckb | هەلەکانی کار دوای ئەوەی ستاف پشکنینیان دەکات لێرە دەردەکەون. |
| jobs.allCities | ckb | هەموو شارەکان پیشان بدە |
| jobs.factPay | ckb | مووچە |
| jobs.factPosted | ckb | بڵاوکراوەتەوە |
| jobs.factEnds | ckb | دادەخرێت |
| jobs.factsLabel | ckb | دەربارەی ئەم هەلی کارە |

## #38 Services and Freelancer profile

English is final. Arabic and Sorani are drafts for the owner to read; Badini falls back to English.

- **Services list.** The list is text rows (title, Freelancer, city, "from" price, category, delivery days, rating) with no cover pictures, as the redesign has no image slots. The results line "Results: {count}" now shows only at 10 or more.
- **Empty and failed.** "No Services are published yet." (nothing is published) is told apart from "No services match these filters yet." (filters), and a failed read shows "This list could not be loaded." with Try again.
- **Service page.** Trust details, the payment note and the guided request are unchanged word for word. Only the order changed: on a phone the request panel follows the packages, then the questions and Reviews.
- **Pictures.** A cover or portfolio image is shown only when the Freelancer uploaded one.

| Key | Locale | Draft |
|---|---|---|
| market.noServicesYet | ar | لم تُنشر أي خدمة بعد. |
| market.priceNotListed | ar | السعر غير مذكور |
| market.servicesListLabel | ar | الخدمات |
| market.requestPanelLabel | ar | اطلب هذه الخدمة |
| market.noServicesYet | ckb | هێشتا هیچ خزمەتگوزارییەک بڵاو نەکراوەتەوە. |
| market.priceNotListed | ckb | نرخ دیارنەکراوە |
| market.servicesListLabel | ckb | خزمەتگوزارییەکان |
| market.requestPanelLabel | ckb | ئەم خزمەتگوزارییە داوا بکە |
