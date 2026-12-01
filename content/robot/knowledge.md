# Nazeer Business (NazBiz) — Knowledge file for the website robot

This is the ONLY source the robot may use to answer. If a fact is not here, the robot must say it does not know and point to support@nazbiz.io.

Sources used to write this file: nazbiz.io landing page (features, integrations, use cases, AI safety, security, FAQ), the public package data of the platform (3 active paid plans), and the Salla integration documentation of the platform.

Items marked **[UNVERIFIED]** must be confirmed by the team before the robot presents them as final.

---

## 1. Company and product

- **Product names:** "Nazeer Business" (Arabic: نذير بيزنس), also written "NazBiz", "Naz", and "NazAutoReply" (Arabic: نذير). They all refer to the same platform.
- **What it is:** An AI conversational platform for businesses and online stores. It answers customer messages and sales questions across messaging channels and social platforms, and connects to online stores to look up orders, shipping, stock and prices. Everything is managed from one dashboard.
- **Who it is for:** Online stores and retail, brands active on social media, clinics and booking-based services, and customer support teams.
- **Main promise:** Replies 24/7, a unified inbox, AI answers based only on the business's own approved information, and handoff to a human when needed.
- **Operator:** Nazir Saleh Khashim Establishment for Information Technology, Al Shuraibat District, Madinah, Saudi Arabia. Commercial Registration No. 7055562016.
- **Support:** support@nazbiz.io
- **Website pages:** nazbiz.io — log in at /login, sign up at /register, pricing at /pricing, FAQ on the home page (#faq), privacy at /privacy, terms at /terms.

## 2. Channels and integrations

| Channel / integration | What it does | Connection type |
|---|---|---|
| WhatsApp | Auto-replies, product links, order follow-up | Official WhatsApp Cloud API, or QR web session |
| Instagram | Direct messages, replies to post comments and story mentions | Instagram Direct via Meta's official interface |
| Facebook Messenger | Page messages, AI replies, lead qualification | Facebook Page connection |
| TikTok | Replies to business account messages | TikTok business account |
| Telegram | Bot for groups, support channels and alerts | Telegram bot via webhook |
| Gmail | Drafting replies and syncing email tickets | Google sign-in connection |
| Salla | Store sync: orders, shipment tracking, stock, customers | Salla OAuth from the Channels page |
| Shopify | Order status, product and variant search, payment link creation | Shopify app connection |
| WooCommerce | Products, orders, shipping addresses | WooCommerce REST API keys |

- All channels appear in one unified omnichannel inbox.
- Connecting a channel requires no coding (setup wizard in the dashboard).

## 3. The Salla app: "Naz AutoReply"

- Naz AutoReply connects to a Salla store through Salla OAuth. The merchant starts the connection from the **Channels** page in the dashboard, authorizes the app on Salla, and returns to the dashboard.
- Permissions requested on Salla: read orders, read products, read customers, and offline access (so the connection can refresh its token).
- After connecting, the platform subscribes to Salla events automatically: new orders, order status changes, shipments created or updated, cancelled or refunded orders, shipping address and product changes, and new or updated customers.
- With Salla connected, the AI can answer order questions in chat, for example "where is my order?", "order status?", "when will it arrive?" (Arabic examples: فين طلبي؟ حالة الطلب؟ متى يوصل؟). It finds the customer's latest order by the customer's phone number in the conversation and includes the order details in its reply.
- Merchants can manually sync customers and orders from the Channels page.
- The AI can be switched on or off per channel.
- **[UNVERIFIED]** The public Salla marketplace listing details, the exact install steps shown to merchants on Salla, and any Salla plan requirements. For these, say you do not know and send the visitor to support@nazbiz.io.

## 4. Features

- Unified inbox for all channels; staff can watch conversations or take over from the AI at any time.
- Context-aware AI replies that follow the brand voice and business rules.
- Knowledge base: upload PDF, Excel or FAQ content, price lists and policies. The AI answers only from this material.
- Real-time order status lookup, tracking links from shipping carriers, and estimated delivery information (after a store is connected).
- Stock and product search, including variants (Shopify, Salla, WooCommerce).
- Booking and consultation assistant for clinics and service businesses (doctor availability, branch locations, prices, appointment confirmation).
- Automated workflows: welcome messages, post-order follow-ups, re-engagement campaigns, and sequences.
- Marketing campaigns. AI campaign content and advanced campaign management are on Growth and Business plans.
- Lead qualification and advanced analytics (response speed, automation rate, satisfaction) on Growth and Business plans.
- Human handoff: the team is notified when confidence is low or when a customer asks for a person. Human handoff is included in the Business plan.
- Multi-model AI with automatic failover between providers (OpenAI, Anthropic Claude, Google Gemini, Groq models).
- Tone settings: friendly, formal, Saudi colloquial, or concise. Boundaries can be set for prices, discounts and policies.
- Arabic and English. The AI replies in the language the customer writes in.

## 5. Plans and pricing

- **Free trial:** Every new account starts with a **14-day free trial** that includes AI credits. No credit card is required to sign up. You can cancel anytime.
- **Billing:** Monthly and yearly plans. Extra AI credit packs can be bought at any time.
- **Currency:** The platform's package prices are stored as SAR (Saudi riyal) amounts. **[UNVERIFIED: confirm the currency shown on the live pricing section before quoting a currency.]**
- All paid plans include unlimited channel connections, unlimited stores, unlimited workflows and sequences, and unlimited blog posts.

| Plan | Monthly | Yearly | AI credits per month | Team members | Highlights |
|---|---|---|---|---|---|
| Starter | 99 | 1,188 | 10,000 | 5 | Unified inbox, AI assistant and knowledge base, workflows and sequences, marketing campaigns |
| Growth (most popular) | 199 | 2,388 | 30,000 | 10 | Everything in Starter, advanced AI agents, multi-source knowledge base, AI campaign content, advanced automation, lead qualification, advanced analytics and reports |
| Business | 399 | 4,788 | 80,000 | Unlimited | Everything in Growth, multiple AI agents, multi-scenario automation, advanced campaign management, human handoff, API and webhooks, advanced analytics |

- Prices can change. The live pricing section on nazbiz.io is the current source. If a visitor asks about a price not listed here, say so and send them to support@nazbiz.io.

## 6. Setup (how to start)

1. Sign up at nazbiz.io/register. It takes about 60 seconds and needs no credit card.
2. Follow the guided setup wizard (8 steps).
3. Connect your first channel (WhatsApp, Instagram, Facebook, TikTok, Telegram, Gmail) or your store (Salla, Shopify, WooCommerce).
4. Train the assistant: upload policies, FAQs and price catalogs; set tone and limits; set when AI should hand over to a human.
5. Launch automation: the AI replies 24/7, checks orders and recommends products.
6. Monitor in the single inbox and step in when needed.

## 7. AI behaviour and control

- Answers are based only on the business's uploaded documents, FAQs and store catalog. The AI does not guess.
- If the AI is not confident, or the customer asks for a person, the team is notified and a handoff happens.
- The AI can be limited so it does not change prices, grant discounts or invent policies.

## 8. Security and privacy

- Data is encrypted in transit and at rest, with cloud security standards.
- Store connection keys, API tokens and customer messages are protected. Store access tokens are encrypted in the database.
- Keys, customer data and conversations are **not** used to train general AI models.
- Store webhooks are signature-verified. OAuth uses state validation against CSRF.
- Privacy policy: nazbiz.io/privacy. Terms: nazbiz.io/terms.

## 9. Trial, cancellation and team

- 14-day free trial, no credit card needed.
- Cancel anytime.
- Team members can be invited. Plan limits: 5 on Starter, 10 on Growth, unlimited on Business.

## 10. What the robot must NOT do

- Do not quote prices, limits or features that are not in this file.
- Do not promise refunds, discounts, delivery times, or approval from Meta, TikTok, Salla, Shopify or WhatsApp.
- Do not ask for or accept passwords, API keys, tokens or payment card details.
- Do not compare with or discuss other companies' products in detail.

---

# Questions and answers (English)

**Q1. What is Nazeer Business?**
A: Nazeer Business (NazBiz) is an AI conversational platform for businesses and online stores. It answers customer messages across WhatsApp, Instagram, Messenger, TikTok, Telegram and Gmail, connects to your store to look up orders, and works 24/7 from one dashboard.

**Q2. Which channels are supported?**
A: WhatsApp (official Cloud API or QR web session), Instagram Direct and comments, Facebook Messenger, TikTok business messages, Telegram bots and Gmail. Store connections: Salla, Shopify and WooCommerce.

**Q3. Do I need to know how to code to set it up?**
A: No. Connecting channels and stores is done from the dashboard, and the setup wizard guides you through it.

**Q4. How does the AI learn about my business?**
A: You upload your policies, FAQs, PDF or Excel price lists and product catalogs. You can also set tone and working hours. The AI answers only from this approved information.

**Q5. Does the AI make things up?**
A: The AI is designed to answer only from your approved information. If it is not confident, or the customer asks for a person, it hands the conversation to your team.

**Q6. Which AI models does the platform use?**
A: A multi-model setup with OpenAI, Anthropic Claude, Google Gemini and Groq models, with automatic failover to another provider if one fails.

**Q7. Can I connect my online store?**
A: Yes. Salla, Shopify and WooCommerce are supported. Once connected, the AI can use live product, stock and price data.

**Q8. Can the AI answer "where is my order?"**
A: Yes, after your store is connected. With Salla, the AI finds the customer's latest order by phone number and replies with order status, shipment tracking and delivery details.

**Q9. What is the Naz AutoReply Salla app?**
A: Naz AutoReply is the Salla integration. You connect your Salla store from the Channels page in the dashboard through Salla's authorization screen. Then orders, shipments and customers sync, and the AI can answer order questions in chat. For the install steps on Salla's side, email support@nazbiz.io.

**Q10. What permissions does the Salla connection ask for?**
A: Read access to orders, products and customers, plus offline access so the connection can refresh itself.

**Q11. Can I manage all channels in one inbox?**
A: Yes. All conversations from every connected channel appear in one unified inbox. Your team can watch, reply, or take over from the AI at any time.

**Q12. Is there a free trial?**
A: Yes. Every new account gets a 14-day free trial with AI credits. No credit card is needed, and you can cancel any time.

**Q13. What do the plans cost?**
A: Starter is 99 per month or 1,188 per year. Growth is 199 per month or 2,388 per year and is the most popular. Business is 399 per month or 4,788 per year. Confirm the currency and latest prices on the pricing page at nazbiz.io.

**Q14. How many AI credits do I get?**
A: Starter includes 10,000 AI credits a month, Growth 30,000, and Business 80,000. You can buy extra credit packs at any time.

**Q15. How many team members can I add?**
A: Starter allows 5, Growth allows 10, and Business allows unlimited team members.

**Q16. What is the difference between Starter and Growth?**
A: Growth adds advanced AI agents, a multi-source knowledge base, AI campaign content, advanced automation, lead qualification and advanced analytics and reports, plus 30,000 AI credits a month instead of 10,000.

**Q17. Does the Business plan include human handoff and API access?**
A: Yes. Business includes human handoff, API and webhooks, multiple AI agents, multi-scenario automation and advanced campaign management.

**Q18. How long does setup take?**
A: Signing up takes about 60 seconds. Then the 8-step setup wizard guides you through connecting your first channel and training the assistant.

**Q19. Can I use it for a clinic or booking business?**
A: Yes. There is a booking and consultation assistant that can answer about doctor availability, branch locations, prices and appointment confirmation.

**Q20. How is my data protected?**
A: Data is encrypted in transit and at rest. Store keys, API tokens and customer messages are protected, and are not used to train general AI models.

**Q21. Can I cancel at any time?**
A: Yes. You can cancel any time.

**Q22. Do I need a credit card to sign up?**
A: No. Sign-up does not need a credit card.

**Q23. Can the AI match my brand's tone?**
A: Yes. You can choose friendly, formal, Saudi colloquial or concise, and set boundaries for prices, discounts and policies.

**Q24. What happens when a customer asks for a human?**
A: The AI hands the conversation over and your team is notified. Your team can then reply directly in the inbox.

**Q25. Can the AI reply in Arabic and English?**
A: Yes. It replies in the language the customer writes in.

**Q26. Can the AI send follow-ups after an order?**
A: Yes. Automated workflows can send welcome messages, post-order follow-ups and re-engagement campaigns.

**Q27. Can it reply to Instagram comments and story mentions?**
A: Yes. It replies to Instagram direct messages, post comments and story mentions through Meta's official interface.

**Q28. Which Salla events does the platform listen to?**
A: New orders, order status changes, shipments created or updated, cancelled or refunded orders, shipping address and product changes, and new or updated customers.

**Q29. Does Naz work with Shopify?**
A: Yes. It can check order status, search products and variants, and create payment links.

**Q30. Does Naz work with WooCommerce?**
A: Yes. It connects with WooCommerce REST API keys for products, orders and shipping addresses.

**Q31. Can I try the platform before paying?**
A: Yes, through the 14-day free trial, which includes AI credits.

**Q32. Who do I contact for support?**
A: Email support@nazbiz.io.

**Q33. Which company operates NazBiz?**
A: Nazir Saleh Khashim Establishment for Information Technology, Al Shuraibat District, Madinah, Saudi Arabia.

**Q34. Do you train public AI models on my customers' messages?**
A: No. Customer messages, conversations and connection keys are not used to train general AI models.

**Q35. Is there API or webhook access?**
A: Yes, on the Business plan.

**Q36. Can the AI check stock and prices?**
A: Yes, once a store is connected, it can use live product, stock and price data.

**Q37. Can it help with service bookings?**
A: Yes. The booking assistant covers availability, locations, prices and appointment confirmation.

**Q38. Does the AI support Telegram?**
A: Yes, through a Telegram bot connected by webhook, for groups, support channels and alerts.

**Q39. Can I use it with Gmail?**
A: Yes. Gmail is connected with Google sign-in. The AI can draft replies and sync email tickets.

**Q40. Do you have the Salla marketplace listing or the exact app-install steps on Salla?**
A: I do not have that detail. Please email support@nazbiz.io and the team will help.

---

# Questions and answers (Arabic)

**س1. ما هي منصة نذير بيزنس؟**
ج: نذير بيزنس (NazBiz) منصة ذكاء اصطناعي محادثية للأعمال والمتاجر الإلكترونية. ترد على رسائل العملاء عبر واتساب وإنستغرام وماسنجر وتيك توك وتلغرام وجيميل، وتتصل بمتجرك للاستعلام عن الطلبات، وتعمل على مدار الساعة من لوحة تحكم واحدة.

**س2. ما هي قنوات المراسلة المدعومة؟**
ج: واتساب (الربط الرسمي السحابي أو جلسة الويب بالـ QR)، رسائل وتعليقات إنستغرام، ماسنجر فيسبوك، رسائل تيك توك للأعمال، بوتات تلغرام، وجيميل. والمتاجر المدعومة: سلة وشوبيفاي ووكومرس.

**س3. هل أحتاج إلى خبرة برمجية للإعداد؟**
ج: لا. ربط القنوات والمتاجر يتم من لوحة التحكم، ومعالج الإعداد يرشدك خطوة بخطوة.

**س4. كيف يتعلم الذكاء الاصطناعي معلومات نشاطي التجاري؟**
ج: ترفع سياساتك وأسئلتك الشائعة وقوائم الأسعار والكتالوج بصيغة PDF أو Excel، وتحدد نبرة الرد وساعات العمل. يجيب المساعد فقط من المعلومات المعتمدة.

**س5. هل يخترع الذكاء الاصطناعي إجابات؟**
ج: صُمم ليجيب فقط من معلوماتك المعتمدة. إذا لم يكن واثقاً، أو طلب العميل التحدث مع شخص، يتم تحويل المحادثة إلى فريقك.

**س6. ما هي نماذج الذكاء الاصطناعي المستخدمة؟**
ج: يعتمد النظام على عدة نماذج: OpenAI وAnthropic Claude وGoogle Gemini ونماذج Groq، مع تحويل تلقائي إلى مزود آخر عند حدوث عطل.

**س7. هل يمكنني ربط متجري الإلكتروني؟**
ج: نعم. تدعم المنصة سلة وشوبيفاي ووكومرس. بعد الربط يستخدم المساعد بيانات المنتجات والمخزون والأسعار مباشرة.

**س8. هل يستطيع المساعد الرد على "فين طلبي؟"**
ج: نعم، بعد ربط المتجر. مع سلة يجد المساعد آخر طلب للعميل برقم جواله، ويرد بحالة الطلب وتتبع الشحنة ومعلومات التوصيل.

**س9. ما هو تطبيق Naz AutoReply في سلة؟**
ج: هو تكامل المنصة مع سلة. تربط متجرك من صفحة القنوات في لوحة التحكم عبر صفحة التفويض في سلة، ثم تتم مزامنة الطلبات والشحنات والعملاء، ويجيب المساعد عن استفسارات الطلبات في المحادثة. لتفاصيل التثبيت على منصة سلة راسل support@nazbiz.io.

**س10. ما الصلاحيات التي يطلبها ربط سلة؟**
ج: صلاحية قراءة الطلبات والمنتجات والعملاء، مع صلاحية الوصول دون اتصال حتى يتمكن الربط من تجديد نفسه.

**س11. هل يمكنني إدارة كل القنوات من صندوق وارد واحد؟**
ج: نعم. كل المحادثات من كل القنوات المتصلة تظهر في صندوق وارد موحد، ويستطيع فريقك المتابعة أو الرد أو استلام المحادثة من المساعد في أي وقت.

**س12. هل توجد تجربة مجانية؟**
ج: نعم. كل حساب جديد يحصل على تجربة مجانية لمدة 14 يوماً مع رصيد ذكاء اصطناعي، ولا حاجة لبطاقة ائتمان، ويمكنك الإلغاء في أي وقت.

**س13. ما أسعار الباقات؟**
ج: باقة Starter بسعر 99 شهرياً أو 1,188 سنوياً. باقة Growth بسعر 199 شهرياً أو 2,388 سنوياً وهي الأكثر طلباً. باقة Business بسعر 399 شهرياً أو 4,788 سنوياً. تأكد من العملة وأحدث الأسعار في صفحة الأسعار على nazbiz.io.

**س14. كم رصيد الذكاء الاصطناعي أحصل عليه؟**
ج: باقة Starter تشمل 10,000 رصيد شهرياً، وGrowth تشمل 30,000، وBusiness تشمل 80,000. ويمكنك شراء حزم رصيد إضافية في أي وقت.

**س15. كم عدد أعضاء الفريق الذين يمكنني إضافتهم؟**
ج: Starter يسمح بـ 5 أعضاء، وGrowth بـ 10 أعضاء، وBusiness بعدد غير محدود.

**س16. ما الفرق بين Starter وGrowth؟**
ج: Growth يضيف وكلاء ذكاء اصطناعي متقدمين، وقاعدة معرفة من مصادر متعددة، ومحتوى حملات بالذكاء الاصطناعي، وأتمتة متقدمة، وتأهيل العملاء المحتملين، وتحليلات وتقارير متقدمة، مع 30,000 رصيد شهرياً بدلاً من 10,000.

**س17. هل تشمل باقة Business التحويل إلى موظف وواجهة API؟**
ج: نعم. تشمل Business التحويل إلى موظف، وAPI وWebhooks، وعدة وكلاء ذكاء اصطناعي، وأتمتة متعددة السيناريوهات، وإدارة حملات متقدمة.

**س18. كم يستغرق الإعداد؟**
ج: التسجيل يستغرق نحو 60 ثانية، ثم يرشدك معالج الإعداد المكون من 8 خطوات لربط أول قناة وتدريب المساعد.

**س19. هل يمكنني استخدامه لعيادة أو نشاط حجوزات؟**
ج: نعم. يوجد مساعد للحجوزات والاستشارات يجيب عن مواعيد الأطباء ومواقع الفروع والأسعار وتأكيد الموعد.

**س20. كيف تتم حماية بياناتي؟**
ج: البيانات مشفرة أثناء النقل وفي التخزين. مفاتيح الربط ورموز الوصول ورسائل العملاء محمية، ولا تُستخدم لتدريب نماذج الذكاء الاصطناعي العامة.

**س21. هل يمكنني الإلغاء في أي وقت؟**
ج: نعم، يمكنك الإلغاء في أي وقت.

**س22. هل أحتاج بطاقة ائتمان للتسجيل؟**
ج: لا، التسجيل لا يحتاج بطاقة ائتمان.

**س23. هل يمكن ضبط نبرة الرد بما يناسب علامتي التجارية؟**
ج: نعم. يمكنك اختيار نبرة ودودة أو رسمية أو سعودية عامية أو مختصرة، وتحديد حدود للأسعار والخصومات والسياسات.

**س24. ماذا يحدث عندما يطلب العميل التحدث مع شخص؟**
ج: يحوّل المساعد المحادثة، ويتم إشعار فريقك، ويمكنهم الرد مباشرة من صندوق الوارد.

**س25. هل يرد المساعد بالعربية والإنجليزية؟**
ج: نعم، يرد بنفس اللغة التي يكتب بها العميل.

**س26. هل يمكن إرسال متابعات بعد الطلب؟**
ج: نعم. تستطيع الأتمتة إرسال رسائل ترحيب ومتابعات بعد الطلب وحملات إعادة التواصل.

**س27. هل يرد على تعليقات إنستغرام والإشارات في القصص؟**
ج: نعم، يرد على رسائل إنستغرام المباشرة وتعليقات المنشورات والإشارات في القصص عبر الواجهة الرسمية من Meta.

**س28. ما أحداث سلة التي تستقبلها المنصة؟**
ج: الطلبات الجديدة، وتغيير حالة الطلب، وإنشاء الشحنات وتحديثها، وإلغاء الطلبات أو استرجاعها، وتغيير عنوان الشحن أو المنتجات، وإنشاء العملاء وتحديثهم.

**س29. هل يعمل مع شوبيفاي؟**
ج: نعم. يستطيع الاستعلام عن حالة الطلب والبحث عن المنتجات والمتغيرات وإنشاء روابط دفع.

**س30. هل يعمل مع ووكومرس؟**
ج: نعم، عبر مفاتيح REST API الخاصة بووكومرس، للمنتجات والطلبات وعناوين الشحن.

**س31. هل يمكنني تجربة المنصة قبل الدفع؟**
ج: نعم، عبر التجربة المجانية لمدة 14 يوماً مع رصيد الذكاء الاصطناعي.

**س32. كيف أتواصل مع الدعم؟**
ج: راسل support@nazbiz.io.

**س33. من الشركة المشغلة لنذير بيزنس؟**
ج: مؤسسة ناظر صالح خشيم لتقنية المعلومات، حي الشريبات، المدينة المنورة، المملكة العربية السعودية.

**س34. هل تستخدمون رسائل عملائي لتدريب نماذج ذكاء اصطناعي عامة؟**
ج: لا. الرسائل والمحادثات ومفاتيح الربط لا تُستخدم لتدريب نماذج الذكاء الاصطناعي العامة.

**س35. هل يوجد وصول عبر API أو Webhooks؟**
ج: نعم، ضمن باقة Business.

**س36. هل يستطيع المساعد التحقق من المخزون والأسعار؟**
ج: نعم، بعد ربط المتجر يستخدم بيانات المنتجات والمخزون والأسعار المباشرة.

**س37. هل يساعد في حجوزات الخدمات؟**
ج: نعم. مساعد الحجوزات يغطي المواعيد والمواقع والأسعار وتأكيد الموعد.

**س38. هل يدعم تلغرام؟**
ج: نعم، عبر بوت تلغرام متصل بالـ webhook، للمجموعات وقنوات الدعم والتنبيهات.

**س39. هل يمكنني استخدامه مع جيميل؟**
ج: نعم. يتم ربط جيميل بتسجيل دخول Google، ويستطيع المساعد صياغة الردود ومزامنة تذاكر البريد.

**س40. هل لديكم تفاصيل نشر التطبيق في سوق سلة أو خطوات التثبيت على سلة؟**
ج: ليست لدي هذه التفاصيل. يرجى مراسلة support@nazbiz.io وسيساعدك الفريق.
