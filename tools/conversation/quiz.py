# أسئلة الواجب: (السؤال، الصحيح، خطأ، خطأ)
QA={
1:[("Where is Sara from?","Egypt","Jeddah","Riyadh"),("What does Sara do?","She is a nurse.","She is a student.","She is a teacher."),("What does Adam study?","Business","English","Medicine")],
2:[("When does Sara make a new dish?","Every Friday","Every morning","Every month"),("What does Adam like?","Playing football","Cooking rice","Driving"),("What do they both hate?","Waiting in traffic","Reading books","Making dinner")],
3:[("How old is Lina?","Twenty-six","Sixteen","Thirty-six"),("What did Lina study?","English","Business","Cooking"),("Where does she work now?","In a small school","In a big hospital","In a restaurant")],
4:[("What time did Omar get up?","At five","At seven","At eight"),("Why did he get up early?","He had a meeting.","He had a flight.","He went to the gym."),("What do they need now?","A coffee","A taxi","A holiday")],
5:[("Who did Sara visit?","Her grandmother","Her sister","Her teacher"),("What did Adam do?","He watched a film.","He cooked lunch.","He went to work."),("How was the film?","Terrible","Lovely","Great")],
6:[("When is Lina free?","On Friday evening","On Friday morning","On Saturday"),("Where are they going to meet?","At a new restaurant","At Lina's house","At the cinema"),("What time are they going to meet?","At seven","At six","At eight")],
7:[("What does Sara order?","Chicken with rice","Soup and salad","A big cake"),("What does she drink?","Orange juice","Cold water","Coffee with sugar"),("How was the food?","Delicious","Very cold","Too expensive")],
8:[("How much is the jacket?","Sixty dollars","Sixteen dollars","Six dollars"),("What colour does Adam want?","Black","Blue","Red"),("How does he pay?","By card","In cash","By phone")],
9:[("What is Lina's problem?","She can't find her bag.","She lost her passport.","She missed her flight."),("What does the bag look like?","Big and blue","Small and red","Big and black"),("Where did Lina fly from?","Cairo","Dubai","Jeddah")],
10:[("What is Omar's question about?","The meeting","The salary","His holiday"),("Where is the meeting?","In room four","In room ten","At home"),("Who does Omar want to bring?","A friend from his team","His manager","His brother")],
11:[("Why does Adam like working from home?","He saves time and money.","He sleeps all day.","He has a big house."),("What does Sara miss?","Her friends at work","Her old car","Her manager"),("How many days at home are enough?","Two","Three","Five")],
12:[("How much experience does Sara have?","Three years","Three months","Ten years"),("What did she make for her students?","Speaking games","New books","Short films"),("When can she start?","Next week","Today","Next year")]}
# المحادثة الإضافية (للاختبارين)
Q4={1:[("Where is Noor from?","Jordan","Egypt","Turkey"),("What does Noor do?","She is a designer.","She is a nurse.","She is a waiter."),("What does Noor love?","Drawing","Cooking","Driving")],
2:[("Where is Sara going to go?","Turkey","Dubai","Cairo"),("When did they buy the tickets?","Yesterday","Last month","Two years ago"),("What is Adam going to do this summer?","He is going to work.","He is going to travel.","He is going to study.")],
3:[("What does Noor want in her coffee?","Just milk","Milk and sugar","Just sugar"),("How much does she pay?","Six dollars","Sixty dollars","Five dollars"),("Where is she going?","To the museum","To the bank","To the airport")],
4:[("How does Adam feel?","Happy, but a little sad","Angry and tired","Bored"),("What was his favourite lesson?","The restaurant","The interview","The airport"),("What is Sara going to do next?","Look for a new job","Travel in the summer","Open a restaurant")]}
# القاعدة: (الجملة، الصحيح، بقية الخيارات)
GR={
1:[("I ____ an engineer.","am","work","have"),("I ____ in Riyadh.","live","am live","am living in"),("I ____ twenty years old.","am","have","do"),("I am ____ accountant.","an","a","the")],
2:[("I love ____ in the evening.","reading","read","reads"),("She enjoys ____ for her family.","cooking","cook","cooked"),("I don't like ____ at night.","driving","drive","drove"),("I hate ____ in traffic.","waiting","wait","waited")],
4:[("I usually ____ at seven.","get up","getting up","got up"),("Yesterday, I ____ to work.","went","go","goes"),("She ____ her family last week.","visited","visit","visits"),("Did you ____ to the park?","go","went","going")],
5:[("I ____ my family last week.","visited","visit","visiting"),("We ____ to the park yesterday.","went","go","goed"),("She ____ a new phone last month.","bought","buyed","buy"),("Did you ____ the film?","watch","watched","watching")],
6:[("____ travel next week.","I'm going to","I going to","I'm go to"),("____ buy a new phone.","She's going to","She going to","She are going to"),("____ have dinner together.","We're going to","We going","We's going to"),("____ come with us?","Are you going to","You are going","Do you going to")],
7:[("____ a coffee, please.","I'd like","I'd like to","I'm like"),("____ pay, please.","I'd like to","I'd like","I'm like to"),("____ book a table for two.","I'd like to","I'd like","I'd liking"),("____ the black jacket, please.","I'd like","I'd like to","I'm like")],
8:[("____ have the bill, please?","Can I","Could you","Are you"),("____ help me, please?","Could you","Can I","Are you"),("____ try this on?","Can I","Could you","Am I"),("____ call a taxi for me, please?","Could you","Can I","Are you")],
10:[("Hello, ____ Sara. Is this Omar?","this is","I'm is","here"),("Can I ____ Omar, please?","speak to","speak","speaking"),("Could you ____ the time, please?","repeat","repeating","repeated"),("Thank you ____ your call.","for","to","on")],
11:[("I like my job ____ I help people.","because","but","so"),("I want to come, ____ I'm busy.","but","so","because"),("I was tired, ____ I went home early.","so","because","but"),("I like the shirt, ____ it's too small.","but","because","so")],
12:[("Last year, I ____ in a shop.","worked","work","works"),("Now I ____ in a school.","work","worked","works"),("She ____ a small team now.","manages","manage","managing"),("I ____ a big problem last week.","solved","solve","solving")]}
GR[1][1]=("I ____ in Riyadh.","live","am live","lives")
# الدرسان 3 و9 بلا قاعدة: صح أم خطأ بعد الاستماع إلى القصة القصيرة
TF={3:[("Sara lives in Cairo now.",0),("Sara is a nurse.",1),("She hates walking.",0),("She wants to visit fifty countries.",1)],
9:[("Omar wants to book a hotel.",1),("He needs a room for five nights.",0),("He wants a hotel near the airport.",1),("He wants to start on Sunday.",1)]}
# ترتيب الكلمات: ترتيب واحد صحيح فقط
OR={1:["Where are you from?","I live in Jeddah."],2:["What is your favourite dish?","I love learning new things."],3:["Where do you live?","My name is Lina."],
4:["I got up at five.","What did you do yesterday?"],5:["How was your weekend?","I visited my grandmother."],6:["Where did you go?","Are you free on Friday?"],
7:["How was your food?","I'd like the chicken, please."],8:["How much is this jacket?","Can I pay by card?"],9:["Could you help me?","I can't find my bag."],
10:["How can I help you?","The meeting is at ten."],11:["What do you think?","I miss my friends."],12:["When can you start?","What are you good at?"]}
OR[7][1]="I'd like an orange juice."
# الكتابة
WRI={1:("ثلاث جمل: اسمي، وبلدي، وعملي أو دراستي","My name is … I'm from … I'm a …"),2:("ثلاث جمل عن وقت فراغي","I love … I enjoy … I don't like …"),3:("خمس جمل عن نفسي، بالخطوات الخمس","Hello! My name is …"),
4:("ثلاث جمل عن صباحي","I usually … I always … I never …"),5:("ثلاث جمل عمّا فعلته أمس","Yesterday, I …"),6:("رسالة قصيرة: دعوة إلى العشاء","Hi! Are you free on …? Let's …"),
7:("طلبي في المطعم: طعام، وشراب، والفاتورة","I'd like … Can I have …"),8:("ثلاثة أسئلة أسألها في المتجر","How much …? Do you have …? Can I …?"),9:("وصف حقيبتي في ثلاث جمل","My bag is … It has …"),
10:("مكالمة قصيرة: اسمي، وسؤالي، والشكر","Hello, this is … Can I …?"),11:("رأيي في موضوع، مع السبب","I think …, because … But …"),12:("ثلاث جمل عن خبرتي","I'm good at … Last year, I … Now I …")}
T1=dict(id='cv-test-1',ti='الاختبار الأول',sub='الدروس 1 إلى 6',task='أعرّف بنفسي، ثم أقول ماذا فعلت أمس، وما خطتي للعطلة القادمة.',fr=('خمس جمل عن يومي وعطلتي','I usually … Yesterday, I … I\'m going to …'))
T3=dict(id='cw-test',ti='الاختبار النهائي',sub='المحاضرات 1 إلى 4',task='مقابلة قصيرة: من أنا، وما عملي أو دراستي، وما خطتي القادمة، ولماذا أتعلم الإنجليزية.',fr=('خمس جمل عن نفسي وخططي','My name is … I usually … I\'m going to …'))
W2D={1:('أن أعرّف بنفسي، وأتحدث عن عملي ووقت فراغي',3,3),2:('أن أتحدث عن يومي وعطلتي وخططي',0,0),3:('أن أطلب في المطعم، وأشتري، وأطلب المساعدة في المطار',7,7),4:('أن أتحدث على الهاتف، وأعطي رأيي، وأجيب في مقابلة',12,11)}
T2=dict(id='cv-test-2',ti='الاختبار النهائي',sub='الدروس 1 إلى 12',task='مقابلة قصيرة: من أنا، وما خبرتي، وما الذي أجيده، ولماذا أتعلم الإنجليزية.',fr=('خمس جمل: رأيي في تعلّم الإنجليزية، مع السبب','I think …, because …'))
TSN={1:'الاسم، والبلد، والعمل أو الدراسة',2:'ثلاثة أشياء أحبها، وشيئان لا أحبهما',3:'التعريف بالنفس كاملًا في 45 ثانية، بالخطوات الخمس',4:'ثلاث جمل عن الصباح، مع usually و always و never',5:'أربع جمل في الماضي: ماذا فعلت أمس؟',6:'دعوة إلى العشاء: اليوم، والساعة، والمكان',7:'طلب وجبة كاملة: من الترحيب إلى الفاتورة',8:'شراء قميص، مع السؤال عن السعر والمقاس واللون',9:'وصف حقيبتي في ثلاث جمل: اللون، والحجم، وشيء مميز',10:'مكالمة قصيرة: التعريف بالاسم، والسؤال عن موعد',11:'رأيي في موضوع: الرأي، ثم because، ثم but',12:'مقابلة عمل كاملة: الخبرة، وما أجيده، ومتى أبدأ'}
# الكلمة الناقصة
CZ={
1:[("My ____ is drawing. I do it every evening.","hobby","surname","country"),("What is your ____? Is it Salem?","surname","hobby","age"),("My ____ food is rice. I love it.","favourite","hometown","major")],
2:[("I love ____. I have fifty books.","reading","cooking","walking"),("I like ____. I make dinner every day.","cooking","drawing","travelling"),("They love ____. They went to Turkey and Egypt.","travelling","reading","cooking")],
3:[("She's a nurse. She works in a ____.","hospital","team","teacher"),("I'm a ____. I love my students.","teacher","company","nurse"),("I have five years of ____.","experience","hospital","engineer")],
4:[("Sorry, I'm ____! The bus was slow.","late","meeting","relax"),("She worked all day, so she is ____.","tired","meeting","late"),("I have a ____ at ten o'clock.","meeting","busy","tired")],
5:[("We ____ a film last night.","watched","went","met"),("I ____ a new bag yesterday.","bought","stayed","went"),("She ____ at home all day.","stayed","bought","watched")],
6:[("I'm tired at night, so I ____ at ten.","go to bed","get up","have breakfast"),("In the morning, I ____: eggs and tea.","have breakfast","go to bed","get home"),("I finish work at four, and I ____ at five.","get home","get up","have breakfast")],
7:[("An orange ____, please.","juice","soup","rice"),("I want something sweet. What's for ____?","dessert","soup","water"),("I'm thirsty. Can I have some ____?","water","rice","dessert")],
8:[("What ____ are you? Large?","size","sale","bill"),("It's on ____ today, so it's cheap.","sale","size","luggage"),("My ____ is very heavy.","luggage","price","sale")],
9:[("My ____ is at six o'clock in the morning.","flight","passport","taxi"),("You need your ____ to travel.","passport","gate","flight"),("I'd like a ____ for two nights, please.","room","gate","flight")],
10:[("I sent you an ____ this morning.","email","meeting","salary"),("Omar is my ____. We work together.","colleague","office","email"),("My ____ is near the bank.","office","salary","email")],
11:[("I can't buy it. It's very ____.","expensive","easy","confident"),("The film was ____. I slept!","boring","useful","confident"),("The exam was ____. I finished fast.","easy","expensive","boring")],
12:[("The ____ is Sunday, so we need to finish today.","deadline","experience","manager"),("I want to ____ my English.","improve","deadline","experience"),("Can you ____ this problem?","solve","manager","deadline")]}
