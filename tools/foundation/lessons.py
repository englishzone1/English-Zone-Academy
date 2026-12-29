import sys; sys.path.insert(0,'/home/claude/b2')
import data as d1
GR=[("Good morning.","غود مورنينغ","صباح الخير","sunrise_over_mountains"),("Good afternoon.","غود أفترنون","مساء الخير، بعد الظهر","sun"),("Good evening.","غود إيفنينغ","مساء الخير، عند اللقاء","cityscape_at_dusk"),("Good night.","غود نايت","تصبح على خير، عند الوداع","crescent_moon")]
L=[
dict(n=1,ar="التحية والاسم",en="Hello!",can=["أنطق الأصوات s a t p i n وأكتب حروفها","أقرأ ست كلمات وثلاث جمل وحدي","ألقي التحية وأقول اسمي","أسأل عن الحال وأجيب"],
 letters=d1.NEW,read=d1.RD,reads=d1.RS,words=d1.SEN,scene="أول يوم في دورة جديدة. آدم ونورا يلتقيان للمرة الأولى.",dlg=d1.DL,
 tt="أي تحية، ومتى؟",table=GR,
 turn=[("t","Good evening. What is your name?"),("y","Good evening. My name is ____."),("t","Nice to meet you. How are you?"),("y","I'm ____, thank you. ____?"),("t","I'm great, thanks. Goodbye!"),("y","____")],ex="Good evening. My name is Sami. / I'm fine, thank you. And you? / Goodbye!",
 notes=[("بدل fine يمكن أن نقول","great ممتاز · good جيد · OK لا بأس"),("My name is Adam. = I'm Adam.","لهما المعنى نفسه، والثانية أكثر استخداماً.")],
 order=[("pen","This is my pen."),("taxi","I need a taxi."),("ticket","Here is my ticket.")],
 reply=[("How are you?","I'm fine, thank you.","I'm Adam."),("Nice to meet you.","Nice to meet you too.","Good night."),("What is your name?","My name is Nora.","And you?")]),
dict(n=2,ar="البلد والجنسية",en="Where are you from?",can=["أنطق الأصوات c k e h r وأكتب حروفها","أقرأ ست كلمات وثلاث جمل وحدي","أقول من أي بلد أنا وما جنسيتي","أسأل شخصاً عن بلده ومدينته"],
 letters=[("c","كْ","مثل الكاف الساكنة، صوت قصير من آخر الحلق.",("coffee","hot_beverage","قهوة"),("cake","shortcake","كعكة")),("k","كْ","حرفان لصوت واحد: k تُنطق مثل c تماماً.",("key","key","مفتاح"),("kiwi","kiwi_fruit","كيوي")),("e","إِ مفتوحة","صوت قصير بين الفتحة والكسرة.",("egg","egg","بيضة"),("envelope","envelope","ظرف")),("h","هْ","زفير خفيف، كما نمسح النظارة.",("hotel","hotel","فندق"),("house","house","بيت")),("r","رْ","اللسان لا يلمس سقف الفم ولا يهتز، أخفّ من الراء العربية.",("ring","ring","خاتم"),("rose","rose","وردة"))],
 read=[("hat","womans_hat","قبعة"),("cat","cat","قطة"),("ten","keycap_10","عشرة"),("pen","pen","قلم"),("tent","tent","خيمة"),("cap","billed_cap","قبعة رياضية")],
 reads=[("Ten pens.","عشرة أقلام."),("Pat a cat.","نربّت على قطة."),("Rest in a tent.","نستريح في خيمة.")],
 words=[("coffee","hot_beverage","قهوة","I love coffee.","آي لَف كوفي","أحبّ القهوة."),("hotel","hotel","فندق","The hotel is nice.","ذَ هوتيل إِز نايس","الفندق جميل."),("key","key","مفتاح","Where is my key?","وير إِز ماي كي","أين مفتاحي؟"),("house","house","بيت","This is my house.","ذِس إِز ماي هاوس","هذا بيتي."),("city","cityscape","مدينة","My city is big.","ماي سيتي إِز بِغ","مدينتي كبيرة."),("country","world_map","بلد","I love my country.","آي لَف ماي كَنتري","أحبّ بلدي."),("egg","egg","بيضة","I eat an egg.","آي إيت أَن إِغ","آكل بيضة."),("ring","ring","خاتم","I have a gold ring.","آي هاف أَ غولد رينغ","لديّ خاتم ذهبي.")],
 scene="آدم ونورا يتعارفان أكثر في الاستراحة.",
 dlg=[("a","Hello, Nora. Where are you from?","هَلو نورا. وير آر يو فروم","أهلاً نورا. من أين أنتِ؟"),("l","I'm from Lebanon. And you?","آيم فروم ليبانون. أند يو","أنا من لبنان. وأنت؟"),("a","I'm from Egypt. I'm Egyptian.","آيم فروم إيجيبت. آيم إيجيبشن","أنا من مصر. أنا مصري."),("l","Nice! Which city?","نايس! ويتش سيتي","جميل! أي مدينة؟"),("a","I'm from Cairo. It is a big city.","آيم فروم كايرو. إِت إِز أَ بِغ سيتي","أنا من القاهرة. هي مدينة كبيرة."),("l","I love Egypt!","آي لَف إيجيبت","أحبّ مصر!")],
 tt="البلد والجنسية",table=[("Egypt, Egyptian","إيجيبت، إيجيبشن","مصر، مصري"),("Syria, Syrian","سيريا، سيريَن","سوريا، سوري"),("Lebanon, Lebanese","ليبانون، ليبانيز","لبنان، لبناني"),("Iraq, Iraqi","إيراك، إيراكي","العراق، عراقي"),("Jordan, Jordanian","جوردن، جوردينيَن","الأردن، أردني"),("Morocco, Moroccan","موروكو، موروكَن","المغرب، مغربي"),("Sudan, Sudanese","سودان، سودانيز","السودان، سوداني"),("Saudi Arabia, Saudi","ساودي أريبيا، ساودي","السعودية، سعودي")],
 turn=[("t","Hello! Where are you from?"),("y","I'm from ____. I'm ____."),("t","Which city?"),("y","I'm from ____."),("t","Is it a big city?"),("y","____. And you?")],ex="I'm from Jordan. I'm Jordanian. / I'm from Amman. / Yes, it is. And you?",
 notes=[("البلد بعد from، والجنسية بعد I'm","I'm from Iraq. · I'm Iraqi."),("حرف كبير دائماً","أسماء البلدان والجنسيات والمدن تبدأ بحرف كبير.")],
 order=[("key","Where is my key?"),("house","This is my house."),("cityscape","My city is big.")],
 reply=[("Where are you from?","I'm from Egypt.","I'm fine, thank you."),("Which city?","I'm from Cairo.","This is my pen."),("I'm from Lebanon. And you?","I'm from Syria.","Goodbye!")]),
dict(n=3,ar="العائلة",en="My family",can=["أنطق الأصوات m d g o وأكتب حروفها","أقرأ ست كلمات وثلاث جمل وحدي","أقدّم أفراد عائلتي","أستخدم he و she استخداماً صحيحاً"],
 letters=[("m","مْمْم","الشفتان مغلقتان، والصوت من الأنف.",("map","world_map","خريطة"),("money","money_bag","مال")),("d","دْ","مثل الدال الساكنة، قصير وسريع.",("door","door","باب"),("dog","dog","كلب")),("g","غْ","مثل الجيم المصرية في «جميل».",("guitar","guitar","غيتار"),("gift","wrapped_gift","هدية")),("o","أُ مفتوحة","الفم مستدير ومفتوح، والصوت قصير.",("orange","tangerine","برتقالة"),("office","office_building","مكتب"))],
 read=[("map","world_map","خريطة"),("man","man","رجل"),("dog","dog","كلب"),("pot","pot_of_food","قدر"),("mom","woman","أمي"),("dad","man_beard","أبي")],
 reads=[("Mom and Dad.","أمي وأبي."),("A man and a dog.","رجل وكلب."),("Get a map.","نُحضر خريطة.")],
 words=[("family","house_with_garden","عائلة","I love my family.","آي لَف ماي فاملي","أحبّ عائلتي."),("mother","old_woman","أم","My mother is kind.","ماي مَذَر إِز كايند","أمي طيبة."),("father","old_man","أب","My father is a doctor.","ماي فاذَر إِز أَ دكتور","أبي طبيب."),("brother","man","أخ","I have two brothers.","آي هاف تو بْرَذَرز","لديّ أخوان."),("sister","woman","أخت","My sister is a teacher.","ماي سِستَر إِز أَ تيتشَر","أختي معلمة."),("son","boy","ابن","This is my son.","ذِس إِز ماي سَن","هذا ابني."),("daughter","girl","ابنة","My daughter is six.","ماي دوتَر إِز سِكس","ابنتي عمرها ست سنوات."),("friend","handshake","صديق","He is my friend.","هي إِز ماي فْرِند","هو صديقي.")],
 scene="نورا ترى صورة عائلية على هاتف آدم.",
 dlg=[("l","Is this your family?","إِز ذِس يور فاملي","هل هذه عائلتك؟"),("a","Yes. This is my father, and this is my mother.","يِس. ذِس إِز ماي فاذَر، أند ذِس إِز ماي مَذَر","نعم. هذا أبي، وهذه أمي."),("l","And who is this?","أند هو إِز ذِس","ومن هذه؟"),("a","This is my sister. She is a doctor.","ذِس إِز ماي سِستَر. شي إِز أَ دكتور","هذه أختي. هي طبيبة."),("l","Do you have a brother?","دو يو هاف أَ بْرَذَر","هل لديك أخ؟"),("a","Yes, I have two brothers. And you?","يِس، آي هاف تو بْرَذَرز. أند يو","نعم، لديّ أخوان. وأنتِ؟"),("l","I have a son and a daughter.","آي هاف أَ سَن أند أَ دوتَر","لديّ ابن وابنة.")],
 tt="الضمائر مع am و is و are",table=[("I am happy.","آي أَم هابي","أنا سعيد"),("You are kind.","يو آر كايند","أنت لطيف"),("He is my brother.","هي إِز ماي بْرَذَر","هو أخي"),("She is my sister.","شي إِز ماي سِستَر","هي أختي"),("We are a family.","وي آر أَ فاملي","نحن عائلة"),("They are my friends.","ذَي آر ماي فْرِندز","هم أصدقائي")],
 turn=[("t","Do you have a brother or a sister?"),("y","Yes, I have ____."),("t","Tell me about your family."),("y","This is my ____. He is ____."),("t","And your mother?"),("y","My mother is ____. I love my ____.")],ex="Yes, I have a sister. / This is my father. He is kind. / My mother is a teacher. I love my family.",
 notes=[("he للمذكر، و she للمؤنث","He is my son. · She is my daughter."),("الجمع بإضافة s","brother → brothers · sister → sisters")],
 order=[("house_with_garden","I love my family."),("boy","This is my son."),("man","I have two brothers.")],
 reply=[("Who is this?","This is my sister.","I'm from Cairo."),("Do you have a brother?","Yes, I have two brothers.","Good evening."),("Is this your family?","Yes, this is my family.","It is a big city.")]),
dict(n=4,ar="الأرقام والهاتف",en="My phone number",can=["أنطق الأصوات u l f b وأكتب حروفها","أقرأ ست كلمات وثلاث جمل وحدي","أعدّ من 0 إلى 10","أعطي رقم هاتفي وأطلب إعادة الكلام"],
 letters=[("u","أَ قصيرة","صوت قصير من وسط الفم، ليس «يو».",("umbrella","umbrella","مظلة"),("up","up_button","إلى الأعلى")),("l","لْ","طرف اللسان خلف الأسنان العليا.",("lemon","lemon","ليمون"),("laptop","laptop","حاسوب محمول")),("f","فْفْف","الأسنان العليا على الشفة السفلى، والصوت مستمر.",("fish","fish","سمك"),("flower","tulip","زهرة")),("b","بْ","مثل الباء، من دون نفخة هواء. هذا هو الفرق عن p.",("book","orange_book","كتاب"),("bag","handbag","حقيبة"))],
 read=[("bus","bus","حافلة"),("cup","teacup_without_handle","كوب"),("bed","bed","سرير"),("milk","glass_of_milk","حليب"),("bag","handbag","حقيبة"),("sun","sun","شمس")],
 reads=[("A big red bus.","حافلة حمراء كبيرة."),("Milk in a cup.","حليب في كوب."),("I am on a bus.","أنا في حافلة.")],
 words=[("phone","mobile_phone","هاتف","This is my phone.","ذِس إِز ماي فون","هذا هاتفي."),("number","input_numbers","رقم","What is your number?","وَت إِز يور نَمبَر","ما رقمك؟"),("address","round_pushpin","عنوان","This is my address.","ذِس إِز ماي أَدرِس","هذا عنواني."),("email","email","بريد إلكتروني","I have a new email.","آي هاف أَ نيو إيميل","لديّ بريد إلكتروني جديد."),("bus","bus","حافلة","The bus is late.","ذَ بَس إِز لَيت","الحافلة متأخرة."),("book","orange_book","كتاب","I like this book.","آي لايك ذِس بوك","يعجبني هذا الكتاب."),("bag","handbag","حقيبة","Where is my bag?","وير إِز ماي باغ","أين حقيبتي؟"),("money","money_bag","مال","I need some money.","آي نيد سَم مَني","أحتاج إلى بعض المال.")],
 scene="آدم يريد أن يتصل بنورا بعد الدورة.",
 dlg=[("a","What is your phone number?","وَت إِز يور فون نَمبَر","ما رقم هاتفك؟"),("l","It is zero, five, three, six.","إِت إِز زيرو، فايف، ثري، سِكس","هو صفر، خمسة، ثلاثة، ستة."),("a","Sorry, can you repeat, please?","سوري، كان يو ريبيت، پليز","عفواً، هل يمكنك الإعادة من فضلك؟"),("l","Zero, five, three, six.","زيرو، فايف، ثري، سِكس","صفر، خمسة، ثلاثة، ستة."),("a","Thank you. I will call you tonight.","ثانك يو. آي وِل كول يو تونايت","شكراً. سأتصل بك الليلة."),("l","OK. See you later!","أوكي. سي يو لَيتَر","حسناً. أراك لاحقاً!")],
 tt="الأرقام من 0 إلى 10",table=[("zero","زيرو","0"),("one","وَن","1"),("two","تو","2"),("three","ثري","3"),("four","فور","4"),("five","فايف","5"),("six","سِكس","6"),("seven","سِڤِن","7"),("eight","أيت","8"),("nine","ناين","9"),("ten","تِن","10")],
 turn=[("t","What is your phone number?"),("y","It is ____."),("t","Sorry, can you repeat, please?"),("y","____."),("t","Thank you. What is your address?"),("y","This is my address: ____.")],ex="It is zero, nine, four, two. / Zero, nine, four, two. / This is my address: 5 Park Street.",
 notes=[("الأرقام تُقال رقماً رقماً","536 في الهاتف: five, three, six"),("حين لا نفهم","Can you repeat, please? أهم جملة لكل متعلّم.")],
 order=[("bus","The bus is late."),("handbag","Where is my bag?"),("money_bag","I need some money.")],
 reply=[("What is your phone number?","It is zero, five, three, six.","I'm from Lebanon."),("Can you repeat, please?","Zero, five, three, six.","Nice to meet you too."),("I will call you tonight.","OK. See you later!","This is my mother.")]),
dict(n=5,ar="العمل",en="What do you do?",can=["أنطق الأصوات j z w v وأكتب حروفها","أقرأ ست كلمات وثلاث جمل وحدي","أقول ما عملي وأين أعمل","أستخدم a و an قبل المهنة"],
 letters=[("j","جْ","مثل الجيم الفصيحة، مع دفع الهواء.",("jeans","jeans","جينز"),("juice","beverage_box","عصير")),("z","زْزْز","مثل الزاي الساكنة، والصوت مستمر.",("zebra","zebra","حمار وحشي"),("zero","keycap_0","صفر")),("w","وْ","الشفتان مستديرتان، مثل الواو في «وَرد».",("watch","watch","ساعة يد"),("window","window","نافذة")),("v","ڤْڤْڤ","مثل f تماماً، مع صوت من الحنجرة.",("violin","violin","كمان"),("video","video_camera","فيديو"))],
 read=[("job","briefcase","وظيفة"),("van","minibus","حافلة صغيرة"),("jet","airplane","طائرة"),("win","trophy","يفوز"),("web","globe_with_meridians","الشبكة"),("jam","honey_pot","مربى")],
 reads=[("Get a job.","نحصل على وظيفة."),("A man in a van.","رجل في حافلة صغيرة."),("I can win.","أستطيع أن أفوز.")],
 words=[("job","briefcase","وظيفة","I like my job.","","أحبّ وظيفتي."),("office","office_building","مكتب","My office is small.","","مكتبي صغير."),("bank","bank","مصرف","I work in a bank.","","أعمل في مصرف."),("shop","convenience_store","متجر","He works in a shop.","","هو يعمل في متجر."),("teacher","woman_teacher","معلم","She is a teacher.","","هي معلمة."),("doctor","man_health_worker","طبيب","I need a doctor.","","أحتاج إلى طبيب."),("engineer","construction_worker","مهندس","I am an engineer.","","أنا مهندس."),("student","student","طالب","Are you a student?","","هل أنت طالب؟")],
 scene="حديث عن العمل قبل بداية الحصة.",
 dlg=[("l","What do you do, Adam?","","ماذا تعمل يا آدم؟"),("a","I'm an engineer. I work in an office.","","أنا مهندس. أعمل في مكتب."),("l","Do you like your job?","","هل تحب عملك؟"),("a","Yes, I do. It is interesting. What do you do?","","نعم. إنه ممتع. وأنتِ ماذا تعملين؟"),("l","I'm a teacher. I work in a school.","","أنا معلمة. أعمل في مدرسة."),("a","That is great!","","هذا رائع!")],
 tt="مهن ومواقف أخرى",table=[("a nurse","","ممرّض"),("a driver","","سائق"),("a cook","","طبّاخ"),("a manager","","مدير"),("an accountant","","محاسب"),("a designer","","مصمّم"),("I work at home.","","أعمل في البيت"),("I don't work now.","","لا أعمل الآن")],
 turn=[("t","What do you do?"),("y","I'm ____."),("t","Where do you work?"),("y","I work in ____."),("t","Do you like it?"),("y","Yes, I do. It is ____.")],ex="I'm a driver. / I work in a hotel. / Yes, I do. It is interesting.",
 notes=[("a قبل الصوت الساكن، و an قبل المتحرك","a teacher · a doctor · an engineer · an office"),("What do you do? تعني: ما عملك؟","ليست «ماذا تفعل الآن؟»")],
 order=[("bank","I work in a bank."),("briefcase","I like my job."),("man_health_worker","I need a doctor.")],
 reply=[("What do you do?","I'm an engineer.","I'm fine, thank you."),("Where do you work?","I work in a school.","I'm from Egypt."),("Do you like your job?","Yes, I do.","It is zero, five, three.")]),
dict(n=6,ar="في المقهى",en="At the café",can=["أنطق y x q sh ch وأكتبها","أقرأ ست كلمات وثلاث جمل وحدي","أطلب طعاماً أو شراباً بأدب","أسأل عن السعر وأشكر"],
 letters=[("y","يْ","مثل الياء في «يوم».",("yes","check_mark_button","نعم"),("yarn","yarn","خيوط صوف")),("x","كْس","صوتان معاً: k ثم s، ويأتي غالباً في آخر الكلمة.",("box","package","صندوق"),("fox","fox","ثعلب")),("q","كْو","تأتي دائماً مع u، وتُنطق kw.",("queen","crown","ملكة"),("quiet","shushing_face","هادئ")),("sh","شْشْش","حرفان لصوت واحد، مثل الشين.",("shop","shopping_bags","متجر"),("shoe","running_shoe","حذاء")),("ch","تْش","حرفان لصوت واحد: ت ثم ش بسرعة.",("chair","chair","كرسي"),("cheese","cheese_wedge","جبن"))],
 read=[("box","package","صندوق"),("fish","fish","سمك"),("ship","ship","سفينة"),("shop","shopping_bags","متجر"),("chips","french_fries","بطاطا مقلية"),("six","keycap_6","ستة")],
 reads=[("Fish and chips.","سمك وبطاطا مقلية."),("Six big ships.","ست سفن كبيرة."),("Shut the box.","نغلق الصندوق.")],
 words=[("menu","clipboard","قائمة الطعام","Can I see the menu?","","هل يمكنني رؤية قائمة الطعام؟"),("tea","teacup_without_handle","شاي","A cup of tea, please.","","كوب شاي من فضلك."),("water","droplet","ماء","I would like some water.","","أودّ بعض الماء."),("sandwich","sandwich","شطيرة","I would like a sandwich.","","أودّ شطيرة."),("cheese","cheese_wedge","جبن","I like cheese.","","أحبّ الجبن."),("chicken","poultry_leg","دجاج","The chicken is very good.","","الدجاج لذيذ جداً."),("cake","shortcake","كعكة","This cake is nice.","","هذه الكعكة لذيذة."),("bill","receipt","الفاتورة","The bill, please.","","الفاتورة من فضلك.")],
 scene="آدم يعمل في مقهى، ونورا زبونة.",
 dlg=[("a","Good evening. What would you like?","","مساء الخير. ماذا تودّين؟"),("l","I would like a coffee, please.","","أودّ قهوة من فضلك."),("a","Small or large?","","صغيرة أم كبيرة؟"),("l","Large, please. How much is it?","","كبيرة من فضلك. كم سعرها؟"),("a","It is three dollars.","","ثلاثة دولارات."),("l","Here you are. Thank you!","","تفضّل. شكراً!"),("a","You are welcome. Enjoy!","","على الرحب والسعة. بالهناء!")],
 tt="عبارات الأدب",table=[("Please.","","من فضلك"),("Thank you very much.","","شكراً جزيلاً"),("You are welcome.","","على الرحب والسعة"),("Excuse me.","","عذراً، للفت الانتباه"),("I'm sorry.","","أنا آسف"),("Here you are.","","تفضّل"),("How much is it?","","كم السعر؟"),("That is all.","","هذا كل شيء")],
 turn=[("t","Good morning. What would you like?"),("y","I would like ____, please."),("t","Anything else?"),("y","Yes, ____, please."),("t","That is five dollars."),("y","____. ____!")],ex="I would like a tea, please. / Yes, a sandwich, please. / Here you are. Thank you!",
 notes=[("I would like أكثر أدباً من I want","وتُختصر في الكلام إلى: I'd like"),("please تغيّر الجملة كلها","نضعها في آخر كل طلب.")],
 order=[("clipboard","Can I see the menu?"),("cheese_wedge","I like cheese."),("sandwich","I would like a sandwich.")],
 reply=[("What would you like?","I would like a coffee, please.","I'm an engineer."),("How much is it?","It is three dollars.","It is a big city."),("Thank you!","You are welcome.","Good night.")]),
dict(n=7,ar="الوقت واليوم",en="What time is it?",can=["أنطق th ng ee oo وأكتبها","أقرأ ست كلمات وثلاث جمل وحدي","أسأل عن الوقت وأجيب","أتحدث عن يومي وأيام الأسبوع"],
 letters=[("th","ثْ","طرف اللسان بين الأسنان، مثل الثاء. وفي this و the تُنطق ذال.",("three","keycap_3","ثلاثة"),("think","thinking_face","يفكّر")),("ng","نْغ","من الأنف، ولا ننطق الغين وحدها. تأتي في آخر الكلمة.",("ring","ring","خاتم"),("king","crown","ملك")),("ee","إي طويلة","صوت طويل مثل الياء في «فيل».",("tree","deciduous_tree","شجرة"),("sleep","sleeping_face","ينام")),("oo","أوو طويلة","صوت طويل مثل الواو في «نور».",("moon","crescent_moon","قمر"),("food","pot_of_food","طعام"))],
 read=[("three","keycap_3","ثلاثة"),("ring","ring","خاتم"),("sleep","sleeping_face","ينام"),("tree","deciduous_tree","شجرة"),("moon","crescent_moon","قمر"),("spoon","spoon","ملعقة")],
 reads=[("I see a tree.","أرى شجرة."),("Three spoons.","ثلاث ملاعق."),("Sing a song.","نغنّي أغنية.")],
 words=[("time","alarm_clock","وقت","What time is it?","","كم الساعة؟"),("morning","sunrise_over_mountains","صباح","I work in the morning.","","أعمل في الصباح."),("breakfast","croissant","فطور","I have breakfast at seven.","","أتناول الفطور الساعة السابعة."),("lunch","bento_box","غداء","I have lunch at one.","","أتناول الغداء الساعة الواحدة."),("dinner","pot_of_food","عشاء","We have dinner at home.","","نتناول العشاء في البيت."),("sleep","person_in_bed","ينام","I sleep at eleven.","","أنام الساعة الحادية عشرة."),("week","calendar","أسبوع","See you next week.","","أراك الأسبوع القادم."),("today","spiral_calendar","اليوم","Today is Monday.","","اليوم الاثنين.")],
 scene="آدم وصل مسرعاً إلى باب الدورة.",
 dlg=[("a","Excuse me, what time is it?","","عذراً، كم الساعة؟"),("l","It is nine o'clock.","","الساعة التاسعة."),("a","Oh no, I'm late! What time is the class?","","يا إلهي، تأخرت! متى الحصة؟"),("l","It is at nine thirty. Don't worry.","","الساعة التاسعة والنصف. لا تقلق."),("a","Great. Do you have time for a coffee?","","رائع. هل لديكِ وقت لقهوة؟"),("l","Yes, I do. Let's go!","","نعم. هيا بنا!")],
 tt="أيام الأسبوع",table=[("Saturday","","السبت"),("Sunday","","الأحد"),("Monday","","الاثنين"),("Tuesday","","الثلاثاء"),("Wednesday","","الأربعاء"),("Thursday","","الخميس"),("Friday","","الجمعة")],
 turn=[("t","What time is it now?"),("y","It is ____."),("t","What time do you have breakfast?"),("y","I have breakfast at ____."),("t","What day is it today?"),("y","Today is ____.")],ex="It is seven o'clock. / I have breakfast at eight. / Today is Sunday.",
 notes=[("الساعة الكاملة والنصف","nine o'clock 9:00 · nine thirty 9:30"),("at للساعة، و in للصباح والمساء","at seven · in the morning · in the evening")],
 order=[("alarm_clock","What time is it?"),("croissant","I have breakfast at seven."),("calendar","See you next week.")],
 reply=[("What time is it?","It is nine o'clock.","It is three dollars."),("What day is it today?","Today is Monday.","I'm a teacher."),("Do you have time for a coffee?","Yes, I do. Let's go!","I'm from Cairo.")]),
dict(n=8,ar="حوار تعارف كامل",en="All about me",can=["أنطق أصوات الشهر الأول كلها","أقرأ كلمات من أربعة وخمسة أصوات","أصف الأشياء بكلمات بسيطة","أجري حواراً كاملاً عن نفسي"],
 letters=[],read=[("help","sos_button","مساعدة"),("gift","wrapped_gift","هدية"),("plant","potted_plant","نبتة"),("swim","person_swimming","يسبح"),("drink","cup_with_straw","يشرب"),("lunch","bento_box","غداء")],
 reads=[("I can help.","أستطيع أن أساعد."),("A gift for Mom.","هدية لأمي."),("I drink milk at lunch.","أشرب الحليب في الغداء.")],
 words=[("big","elephant","كبير","My house is big.","","بيتي كبير."),("small","mouse","صغير","This is a small bag.","","هذه حقيبة صغيرة."),("new","sparkles","جديد","I have a new job.","","لديّ عمل جديد."),("old","classical_building","قديم","It is an old city.","","إنها مدينة قديمة."),("good","thumbs_up","جيد","This is a good book.","","هذا كتاب جيد."),("hot","fire","ساخن","The coffee is hot.","","القهوة ساخنة."),("cold","snowflake","بارد","The water is cold.","","الماء بارد."),("happy","smiling_face_with_smiling_eyes","سعيد","I am very happy today.","","أنا سعيد جداً اليوم.")],
 scene="مقابلة قصيرة: آدم يسأل، ونورا تجيب عن كل ما تعلّمناه.",
 dlg=[("a","Hello! What is your name?","","أهلاً! ما اسمك؟"),("l","My name is Nora.","","اسمي نورا."),("a","Where are you from?","","من أين أنتِ؟"),("l","I'm from Lebanon.","","أنا من لبنان."),("a","What do you do?","","ماذا تعملين؟"),("l","I'm a teacher. I work in a school.","","أنا معلمة. أعمل في مدرسة."),("a","What do you like doing?","","ماذا تحبين أن تفعلي؟"),("l","I like cooking, because it's relaxing.","","أحبّ الطبخ، لأنه يريحني."),("a","Nice to meet you!","","سررتُ بلقائك!")],
 tt="أسئلة الشهر الذهبية",table=[("What is your name?","","ما اسمك؟"),("Where are you from?","","من أين أنت؟"),("Do you have a brother?","","هل لديك أخ؟"),("What is your phone number?","","ما رقم هاتفك؟"),("What do you do?","","ما عملك؟"),("What would you like?","","ماذا تودّ؟"),("What time is it?","","كم الساعة؟"),("What about you?","","وماذا عنك؟")],
 turn=[("t","Hello! Tell me about you."),("y","My name is ____. I'm from ____."),("t","What do you do?"),("y","I'm ____. I work in ____."),("t","What do you like doing?"),("y","I like ____, because it's ____. What about you?")],ex="My name is Sami. I'm from Iraq. / I'm a cook. I work in a hotel. / I like reading, because it's fun. What about you?",
 notes=[("because تطيل الإجابة","I like reading, because it's fun."),("الصفة قبل الاسم","a big house · an old city، بعكس العربية")],
 order=[("sparkles","I have a new job."),("classical_building","It is an old city."),("orange_book","This is a good book.")],
 reply=[("What do you like doing?","I like cooking, because it's relaxing.","It is nine o'clock."),("Tell me about your job.","I'm a teacher. I work in a school.","The bill, please."),("What about you?","I'm from Syria, and I'm a student.","Here you are.")]),
]
ST={1:["I like …","I need a …","This is my …"],2:["I love …","My … is …","I have a …"],3:["My … is …","I have a …","I love my …"],4:["What is your …?","I need …","Where is my …?"],5:["I work in …","I like my …","She is a …"],6:["I would like …","I like …","Can I see …?"],7:["I have … at …","I sleep at …","Today is …"],8:["I have a … bag.","My house is …","The coffee is …"]}
NX={2:"أصوات c k e h r، وحوار عن البلد والجنسية."}
DG=['sh','ch','th','ng','ee','oo']
def gr(w):
    o=[];i=0
    while i<len(w):
        if w[i:i+2] in DG: o.append(w[i:i+2]);i+=2
        else: o.append(w[i]);i+=1
    return o
def audio_keys():
    K=[]
    for l in L:
        K+=[x[0] for r in l['letters'] for x in r[3:]]+[r[0] for r in l['read']]+[r[0] for r in l['reads']]+[r[0] for r in l['words']]+[r[3] for r in l['words']]+[r[0] for r in l['table']]+[q for r in l['reply'] for q in r[:2]]
    return list(dict.fromkeys(K))
def icons():
    S=set()
    for l in L:
        S|={x[1] for r in l['letters'] for x in r[3:]}|{r[1] for r in l['read']+l['words']}|{r[0] for r in l['order']}|{r[3] for r in l['table'] if len(r)>3}
    return S
# المقاطع والنبر (الدرس 7) والأزمنة (الدرس 8)
SY=[("book","orange_book",["book"],0),("sleep","person_in_bed",["sleep"],0),("coffee","hot_beverage",["cof","fee"],0),("hotel","hotel",["ho","tel"],1),("ticket","ticket",["tic","ket"],0),("teacher","woman_teacher",["teach","er"],0),("today","spiral_calendar",["to","day"],1),("water","droplet",["wa","ter"],0),("internet","globe_with_meridians",["in","ter","net"],0),("umbrella","umbrella",["um","brel","la"],1),("engineer","construction_worker",["en","gi","neer"],2)]
TF=[["I worked.","I work.","I will work."],["I was working.","I am working.","I will be working."],["I had worked.","I have worked.","I will have worked."],["I had been working.","I have been working.","I will have been working."]]
TS_=[["She worked.","She works.","She will work."],["She didn't work.","She doesn't work.","She won't work."],["Did she work?","Does she work?","Will she work?"]]
TW_=[("yesterday","أمس","ماضٍ"),("every day","كل يوم","مضارع بسيط"),("now","الآن","مضارع مستمر"),("tomorrow","غداً","مستقبل")]
TQ=[("I ____ every day.",["work","worked"],0,"أعمل كل يوم."),("I ____ yesterday.",["will work","worked"],1,"عملتُ أمس."),("I ____ now.",["am working","worked"],0,"أعمل الآن."),("I ____ tomorrow.",["work","will work"],1,"سأعمل غداً."),("She ____ every day.",["work","works"],1,"هي تعمل كل يوم.")]
L[6]['can']=L[6]['can'][:2]+["أقسّم الكلمة إلى مقاطع وأنطق المقطع القوي"]+L[6]['can'][2:]
L[7]['can']=L[7]['can'][:2]+["أفرّق بين الماضي والمضارع والمستقبل"]+L[7]['can'][2:]
_ak=audio_keys
def audio_keys():
    return list(dict.fromkeys(_ak()+[x for r in TF+TS_ for x in r]+[r[0] for r in TW_]+[r[0] for r in SY]))
_ic=icons
def icons(): return _ic()|{r[1] for r in SY}
# الأحرف الكبيرة وأسماؤها (الدرس 6)
AZ=list(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ","أَي بي سي دي إي إف جي أَيتش آي جَي كَي إل إم إن أو پي كيو آر إس تي يو ڤي دَبِل·يو إكس واي زي".replace('·','‑').split()))
CF=[("E","I","إي","آي"),("A","E","أَي","إي"),("G","J","جي","جَي"),("B","P","بي","پي")]
CQ=[("my name is sami.","My name is Sami."),("i am from egypt.","I am from Egypt."),("today is monday.","Today is Monday.")]
L[5]['can']=L[5]['can'][:2]+["أعرف أسماء الأحرف وأتهجّى اسمي"]+L[5]['can'][2:]
_ak2=audio_keys
def audio_keys(): return list(dict.fromkeys(_ak2()+['L_'+a for a,_ in AZ]+["How do you spell your name?","My name is Sami."]))
# أصوات من أكثر من حرف: موزّعة على الدروس 2 إلى 7، والحروف الصامتة في الدرس 8
PL={
2:dict(s=[("ea","إي طويلة","حرفان لصوت واحد طويل، مثل الياء في «فيل».",("tea","teacup_without_handle","شاي"),("read","open_book","يقرأ")),("ar","آر","آ طويلة، ثم r خفيفة.",("car","automobile","سيارة"),("star","star","نجمة"))],r=["eat","seat","heat","car","park","art"]),
3:dict(s=[("ai","إَي","اسم الحرف A. يأتي في وسط الكلمة.",("rain","cloud_with_rain","مطر"),("train","locomotive","قطار")),("ay","إَي","الصوت نفسه، لكنه يأتي في آخر الكلمة.",("day","sun","يوم"),("say","speaking_head","يقول")),("oa","أَوْ","اسم الحرف O، والشفتان مستديرتان.",("goat","goat","ماعز"),("road","motorway","طريق"))],r=["rain","day","may","goat","coat","soap"]),
4:dict(s=[("a_e","إَي","حرف e في آخر الكلمة صامت، لكنه يجعل a يُنطق باسمه.",("cake","shortcake","كعكة"),("game","video_game","لعبة")),("i_e","آي","القاعدة نفسها: i يُنطق باسمه، و e صامت.",("bike","bicycle","دراجة"),("time","alarm_clock","وقت")),("or","أور","أو مفتوحة، ثم r خفيفة.",("fork","fork_and_knife","شوكة"),("corn","ear_of_corn","ذرة"))],r=["name","lake","nine","like","for","sport"]),
5:dict(s=[("o_e","أَوْ","حرف e صامت، و o يُنطق باسمه.",("nose","nose","أنف"),("rose","rose","وردة")),("u_e","يُو","حرف e صامت، و u يُنطق باسمه.",("cube","ice","مكعّب"),("cute","rabbit","لطيف")),("ou","آوْ","يبدأ بالفتحة وينتهي بالواو.",("cloud","cloud","سحابة"),("mouse","mouse","فأر")),("ow","آوْ","الصوت نفسه، وغالباً في آخر الكلمة. وفي snow يُنطق أَوْ.",("cow","cow","بقرة"),("owl","owl","بومة"))],r=["home","joke","use","house","now","town"]),
6:dict(s=[("oi","أُويْ","يأتي في وسط الكلمة.",("coin","coin","قطعة نقدية"),("oil","oil_drum","زيت")),("oy","أُويْ","الصوت نفسه، في آخر الكلمة.",("boy","boy","ولد"),("toy","teddy_bear","لعبة"))],r=["join","boil","point","boy","toy","enjoy"]),
7:dict(s=[("er","إِر","الأكثر استخداماً، وغالباً في آخر الكلمة.",("water","droplet","ماء"),("teacher","woman_teacher","معلمة")),("ir","إِر","الصوت نفسه، بكتابة أخرى.",("bird","bird","طائر"),("shirt","t_shirt","قميص")),("ur","إِر","الصوت نفسه، بكتابة ثالثة.",("nurse","woman_health_worker","ممرّضة"),("burger","hamburger","برغر"))],r=["her","sister","girl","first","turn","Thursday"])}
SI=[("k","knife","kitchen_knife","سكّين"),("k","knee","leg","ركبة"),("w","write","writing_hand","يكتب"),("w","wrong","cross_mark","خطأ"),("b","thumb","thumbs_up","إبهام"),("gh","night","night_with_stars","ليل"),("gh","light","light_bulb","ضوء"),("h","hour","hourglass_not_done","ساعة"),("t","listen","ear","يستمع")]
PH2={'ea':'ee','ai':'A','ay':'A','a_e':'A','oa':'O','o_e':'O','i_e':'I','u_e':'U','ar':'R','ow':'ou','oy':'oi','ir':'er','ur':'er'}
_c={2:"أنطق الأصوات c k e h r ومعها ea ar",3:"أنطق الأصوات m d g o ومعها ai ay oa",4:"أنطق الأصوات u l f b ومعها a_e i_e or",5:"أنطق الأصوات j z w v ومعها o_e u_e ou ow",6:"أنطق الأصوات y x q sh ch ومعها oi oy",7:"أنطق الأصوات th ng ee oo ومعها er ir ur",8:"أنطق أصوات الكتاب كلها، وأعرف الحروف الصامتة"}
for _n,_t in _c.items(): L[_n-1]['can'][0]=_t
for l in L: l['plus']=PL.get(l['n'],{}).get('s',[]); l['pr']=PL.get(l['n'],{}).get('r',[])
_ak3=audio_keys
def audio_keys(): return list(dict.fromkeys(_ak3()+[x[0] for p in PL.values() for s in p['s'] for x in s[3:]]+[w for p in PL.values() for w in p['r']]+[s[1] for s in SI]))
_ic3=icons
def icons(): return _ic3()|{x[1] for p in PL.values() for s in p['s'] for x in s[3:]}|{s[2] for s in SI}
