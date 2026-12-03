/* Starter deck: Oxford-style core + Academic Word List words with Turkish meaning and context sentence */
const STARTER_RAW = `c|achieve|v|başarmak, elde etmek|She worked hard to *achieve* her goals.
c|afford|v|(parası/zamanı) yetmek|We can't *afford* a new car this year.
c|appreciate|v|takdir etmek, minnettar olmak|I really *appreciate* your help.
c|attempt|n|girişim, deneme|This is my first *attempt* at baking bread.
c|avoid|v|kaçınmak|Try to *avoid* making the same mistake twice.
c|aware|adj|farkında|Are you *aware* of the risks?
c|behaviour|n|davranış|His *behaviour* at the meeting surprised everyone.
c|benefit|n|fayda, yarar|Regular exercise has many health *benefits*.
c|claim|v|iddia etmek|He *claims* that he saw the accident.
c|complain|v|şikâyet etmek|The neighbours *complained* about the noise.
c|confident|adj|kendine güvenen, emin|I feel more *confident* when I prepare well.
c|consider|v|göz önünde bulundurmak|We should *consider* all the options.
c|convince|v|ikna etmek|She *convinced* me to join the course.
c|deal with|phr v|ilgilenmek, başa çıkmak|How do you *deal with* stress at work?
c|decrease|v|azalmak|The number of visitors *decreased* last year.
c|deny|v|inkâr etmek|He *denied* taking the money.
c|depend on|phr v|bağlı olmak|Our plans *depend on* the weather.
c|effort|n|çaba|Learning a language takes time and *effort*.
c|encourage|v|teşvik etmek, cesaretlendirmek|My teacher *encouraged* me to read more.
c|enormous|adj|devasa|They live in an *enormous* house.
c|eventually|adv|sonunda|*Eventually*, we found the right solution.
c|expect|v|beklemek, ummak|I *expect* the results next week.
c|familiar|adj|tanıdık, aşina|Her face looks *familiar*.
c|figure out|phr v|anlamak, çözmek|I can't *figure out* how this machine works.
c|frequently|adv|sık sık|This word is *frequently* used in news reports.
c|gain|v|kazanmak, edinmek|She *gained* experience by working abroad.
c|improve|v|geliştirmek, iyileştirmek|Reading every day will *improve* your vocabulary.
c|include|v|içermek, kapsamak|The price *includes* breakfast.
c|increase|v|artmak, artırmak|Prices have *increased* sharply.
c|influence|n|etki|Parents have a strong *influence* on their children.
c|instead|adv|yerine|Let's walk *instead* of taking the bus.
c|lack|n|eksiklik, yokluk|The project failed because of a *lack* of money.
c|likely|adj|muhtemel|It is *likely* to rain tomorrow.
c|manage|v|başarmak, idare etmek|Did you *manage* to finish the report?
c|mention|v|bahsetmek|She didn't *mention* the problem.
c|opportunity|n|fırsat|This job is a great *opportunity* for you.
c|otherwise|adv|aksi hâlde|Hurry up, *otherwise* we'll miss the train.
c|particular|adj|belirli, özel|Is there any *particular* reason for this?
c|point out|phr v|belirtmek, dikkat çekmek|He *pointed out* a mistake in my calculation.
c|prevent|v|önlemek|Washing your hands helps *prevent* illness.
c|rely on|phr v|güvenmek, dayanmak|You can always *rely on* her.
c|require|v|gerektirmek|This job *requires* good communication skills.
c|responsible|adj|sorumlu|Who is *responsible* for this decision?
c|recognise|v|tanımak, fark etmek|I didn't *recognise* him with a beard.
c|reduce|v|azaltmak|We need to *reduce* our energy use.
c|regret|v|pişman olmak|I *regret* not studying harder at school.
c|remind|v|hatırlatmak|*Remind* me to call my mother.
c|solution|n|çözüm|We need a practical *solution* to this problem.
c|suggest|v|önermek|I *suggest* that we meet on Monday.
c|suitable|adj|uygun|This film isn't *suitable* for children.
c|support|v|desteklemek|My family *supports* my decision.
c|tend to|v|eğiliminde olmak|People *tend to* spend more in December.
c|whereas|conj|oysa, -iken|I like tea, *whereas* my wife prefers coffee.
c|worth|adj|değer|This museum is *worth* visiting.
c|take into account|phr|hesaba katmak|You should *take into account* the cost of travel.
c|come up with|phr v|(fikir, çözüm) bulmak|She *came up with* a brilliant idea.
c|carry out|phr v|gerçekleştirmek, yürütmek|The team *carried out* a survey.
c|run out of|phr v|tükenmek, bitmek|We've *run out of* milk.
c|look forward to|phr v|dört gözle beklemek|I'm *looking forward to* seeing you.
c|though|adv|yine de, gerçi|It was cold. We enjoyed the trip, *though*.
a|analyse|v|analiz etmek|The researchers *analysed* data from 500 participants.
a|approach|n|yaklaşım|We need a new *approach* to the problem.
a|assess|v|değerlendirmek|Teachers *assess* students' progress regularly.
a|assume|v|varsaymak|We cannot *assume* that the results apply to everyone.
a|authority|n|otorite, yetkili makam|Local *authorities* closed the road.
a|available|adj|mevcut, erişilebilir|The report is *available* online.
a|concept|n|kavram|Freedom is a difficult *concept* to define.
a|consist of|v|-den oluşmak|The committee *consists of* ten members.
a|constitute|v|oluşturmak|Women *constitute* half of the workforce.
a|context|n|bağlam|Words have different meanings in different *contexts*.
a|contract|n|sözleşme|She signed a two-year *contract*.
a|data|n|veri|The *data* suggest a clear trend.
a|define|v|tanımlamak|It is hard to *define* success.
a|derive|v|türetmek, elde etmek|Many English words are *derived* from Latin.
a|distribute|v|dağıtmak|Food was *distributed* to the families.
a|environment|n|çevre, ortam|Children need a safe learning *environment*.
a|establish|v|kurmak, tespit etmek|The university was *established* in 1863.
a|estimate|v|tahmin etmek|Experts *estimate* that the cost will double.
a|evident|adj|açık, belli|It is *evident* that the policy has failed.
a|factor|n|etken|Price is a key *factor* in consumer choice.
a|function|n|işlev|The main *function* of the heart is to pump blood.
a|identify|v|belirlemek, saptamak|The study *identified* three main causes.
a|income|n|gelir|Many families live on a low *income*.
a|indicate|v|göstermek, işaret etmek|The results *indicate* a strong link between sleep and memory.
a|individual|n|birey|Each *individual* has different needs.
a|interpret|v|yorumlamak|The data can be *interpreted* in several ways.
a|involve|v|içermek, gerektirmek|The job *involves* a lot of travelling.
a|issue|n|mesele, sorun|Unemployment is a serious *issue*.
a|method|n|yöntem|This *method* is cheap and effective.
a|occur|v|meydana gelmek|The accident *occurred* at midnight.
a|period|n|dönem, süre|The study covered a ten-year *period*.
a|policy|n|politika|The government announced a new energy *policy*.
a|principle|n|ilke|The *principle* of equality is central to democracy.
a|procedure|n|prosedür, işlem|Follow the safety *procedure* carefully.
a|process|n|süreç|Learning is a slow *process*.
a|relevant|adj|ilgili, konuyla bağlantılı|Only include *relevant* information in your essay.
a|research|n|araştırma|Recent *research* shows that bilingualism benefits the brain.
a|respond|v|yanıt vermek, tepki vermek|How did the market *respond* to the news?
a|role|n|rol|Education plays a key *role* in development.
a|significant|adj|önemli, kayda değer|There was a *significant* increase in sales.
a|similar|adj|benzer|The two studies reached *similar* conclusions.
a|source|n|kaynak|Always cite your *sources*.
a|specific|adj|belirli, özgül|Can you give a *specific* example?
a|structure|n|yapı|The *structure* of the essay is clear.
a|theory|n|kuram|Darwin's *theory* changed biology.
a|vary|v|değişmek, farklılık göstermek|Prices *vary* from region to region.
a|consequence|n|sonuç (çoğu kez olumsuz)|The decision had serious *consequences*.
a|emphasis|n|vurgu|The course places *emphasis* on speaking skills.
a|outcome|n|sonuç, çıktı|The *outcome* of the experiment was unexpected.
a|perspective|n|bakış açısı|Try to see the issue from a different *perspective*.
a|potential|adj|potansiyel, olası|We discussed the *potential* risks.
a|furthermore|adv|ayrıca, dahası|The plan is expensive. *Furthermore*, it is risky.
a|nevertheless|adv|yine de|The task was difficult; *nevertheless*, we finished on time.
a|hypothesis|n|hipotez|The results support our *hypothesis*.
a|justify|v|gerekçelendirmek, haklı çıkarmak|How can you *justify* such a high price?
a|predominantly|adv|ağırlıklı olarak|The population is *predominantly* young.
a|inherent|adj|doğasında olan|There are risks *inherent* in any investment.
a|acquire|v|edinmek|Children *acquire* language remarkably fast.
a|adequate|adj|yeterli|The room has *adequate* lighting for reading.
a|consistent|adj|tutarlı|The findings are *consistent* with earlier studies.
a|contribute|v|katkıda bulunmak|Several factors *contributed* to the crisis.
a|emerge|v|ortaya çıkmak|New problems *emerged* during the project.
a|enhance|v|artırmak, güçlendirmek|Good lighting can *enhance* productivity.
a|exceed|v|aşmak|Demand *exceeded* supply.
a|implement|v|uygulamak, hayata geçirmek|The company *implemented* a new system.
a|imply|v|ima etmek|What does the author *imply* in the last paragraph?
a|obtain|v|elde etmek|You must *obtain* permission first.`;
