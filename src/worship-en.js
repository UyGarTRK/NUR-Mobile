// English editorial copy. IDs, Arabic texts, source links and verse references come from the original catalogue.
window.SalatWorshipEN=(()=>{
 const groups={
 'quran-worship':['Worship in the Qur’an','Read a summary of each passage followed by practical guidance from the Sunnah and Islamic law. Open a verse to read the Arabic and your chosen translation.'],
 'hadith-worship':['Worship in the Sunnah','These reports come from Sahih al-Bukhari and Sahih Muslim. Practical notes appear separately from the summaries.'],
 psychology:['Worship and well-being','Explore spiritual reflections, daily examples and research. Experiences vary. These articles cannot diagnose a condition or replace professional care.'],
 namaz:['Salah','How to prepare for prayer and perform its essential movements.'],
 oruc:['Fasting','Intention, timing, missed fasts and fidyah.'],
 zekat:['Zakat','Who pays, who receives and how zakat al-fitr differs.'],
 hac:['Hajj','The pilgrimage and the rules of tawaf.'],umre:['Umrah','The rites of Umrah and purification for tawaf.'],
 kurban:['Sacrifice','Udhiyah, eligible animals and appointing a representative.'],
 abdest:['Wudu','How to perform ablution and where the schools differ.'],
 gusul:['Ghusl','When a full ritual wash is required and how to perform it.'],
 teyemmum:['Tayammum','Purification when water is unavailable or cannot be used.'],
 diger:['Other acts of worship','Vows and spiritual retreat.']
 };
 const kinds={'Temizlik':'Purification','Namaz':'Prayer','Oruç ve i‘tikâf':'Fasting and retreat','Malî ibadetler':'Giving','Hac ve kurban':'Pilgrimage and sacrifice','Dua ve zikir':'Dua and dhikr','Niyet ve kulluk':'Intention and devotion','Haklar ve güzel ahlâk':'Rights and character','Anlam ve dinginlik':'Meaning and peace','Zor zamanlar':'Difficult times','Günlük hayat':'Daily life','Birlik ve dayanışma':'Community and support','Alışkanlık ve denge':'Habits and balance','Duygular ve ilişkiler':'Emotions and relationships'};
 const entries={};
 function add(prefix,rows){
   rows.forEach(([title,summary,...parts],i)=>{
     const entry={title,summary};
     if(prefix==='psychology-'){
       entry.source=parts.pop();
       entry.sections=['Spiritual meaning','In daily life',i===7?'Specialist guidance':'What the research says',[6,7].includes(i)?'Finding support':'For today'];
     }
     entry.question=parts.splice(-2);
     entry.body=parts;
     entries[prefix+i]=entry;
   });
 }
 add('worship-',[
   ["Wudu","Preparing for prayer","The passage describes washing the face and arms to the elbows, wiping the head and cleansing the feet to the ankles.","Sunni practice includes washing bare feet. The Sunnah explains details such as rinsing the mouth and nose.","Does dawn affect my wudu?","Dawn marks the start of a fast. The rules of purification apply independently."],
   ["Ghusl","Full ritual washing","The Qur’an calls for purification after major ritual impurity.","Make the intention and wash the whole body. The Hanafi school includes rinsing the mouth and nose among the essentials.","Do I need ghusl before every prayer?","No. The passage distinguishes ordinary wudu from purification after major impurity."],
   ["Tayammum","When water is unavailable","The verses describe using clean earth to wipe the face and hands when the stated conditions apply.","Make the intention, touch a clean earthen surface and wipe. Schools differ over how far to wipe the arms.","Is travel alone enough?","If usable water is available, travelling alone does not justify tayammum."],
   ["Daily prayer","Times, direction and movement","The verses describe appointed times, facing the Sacred Mosque, standing before Allah, bowing and prostrating.","A rak‘ah includes recitation while standing, bowing, rising and two prostrations with a sitting between them. The prayer ends with a final sitting and salam.","Where do we learn the number of rak‘ahs?","The Sunnah teaches the number and sequence for each prayer."],
   ["Friday prayer","Responding to the call","The Friday call draws worshippers away from trade to remember Allah. They may resume work afterwards.","Listen to the sermon and pray two obligatory rak‘ahs with the imam.","Does the restriction last all day?","Read verses 9 and 10 together. They describe leaving trade for prayer and resuming afterwards."],
   ["Fasting in Ramadan","From dawn to sunset","Fasting cultivates awareness of Allah. The verses set limits on eating, drinking and sexual relations and address illness and travel.","Make your intention before dawn, eat suhoor if possible and break the fast at sunset. Make up days missed for temporary reasons.","What if I miss suhoor?","The pre-dawn meal is recommended. Missing it alone does not invalidate a fast."],
   ["I‘tikaf","Time set aside for worship","The passage mentions retreat in mosques and the restriction on marital intimacy during retreat.","Set aside time for prayer, supplication and recitation. The last ten days of Ramadan have a special place in the Sunnah.","Is every mosque visit a retreat?","I‘tikaf involves a deliberate intention to remain for worship."],
   ["Zakat","Who receives it?","The Qur’an commands zakat and identifies eligible groups, including people in poverty and those burdened by debt.","Identify the asset, threshold and any required holding period before calculating the share due.","Does one rate apply to everything?","The rules vary with the type of wealth."],
   ["Giving generously","Protecting dignity","The verses encourage giving from good earnings and warn against hurtful reminders of generosity.","Find out what would be useful. Offer it discreetly and protect the recipient’s privacy.","How can I help without embarrassing someone?","Ask privately and let the person choose what they need."],
   ["Hajj","Arafat and the Kaaba","Pilgrimage is a duty for those able to undertake it. The passages mention Arafat, remembrance, tawaf and avoiding disputes.","Learn the sequence for your form of Hajj, including ihram, Arafat, Muzdalifah, Mina, tawaf and sa‘i.","Is this a complete itinerary?","These verses highlight parts of Hajj. The practical sequence depends on the pilgrimage you undertake."],
   ["Umrah","Ihram, tawaf and sa‘i","The Qur’an calls for completing Umrah for Allah and mentions Safa and Marwah.","Enter ihram with intention and talbiyah. Perform tawaf and sa‘i, then shave or trim the hair as appropriate.","Do I go to Arafat?","Standing at Arafat belongs to Hajj."],
   ["Tawaf and sa‘i","Counting circuits and lengths","The passages describe circling the Kaaba and recognise Safa and Marwah as signs of Allah.","Keep the Kaaba on your left for seven circuits. Walk seven lengths from Safa, finishing at Marwah.","Is a return trip one length?","Each direction counts separately."],
   ["Sacrifice","Devotion and sharing","The passages connect sacrifice with mentioning Allah’s name, feeding people in need and cultivating piety.","Plan how to share the meat with people who need it.","What gives the offering its value?","The verses draw attention to the worshipper’s devotion."],
   ["Vows","Keeping a commitment","The Qur’an calls for fulfilling vows and praises those who honour them.","Before making a vow, consider what it would require of you.","Is a wish a vow?","A hope and a binding commitment are different. The exact wording matters."],
   ["Supplication","Calling on Allah","The verses describe Allah’s nearness and response, and encourage humble, sincere prayer.","Bring a particular concern to Allah in your own words.","Must I speak loudly?","The emphasis is on humility and sincerity."],
   ["Dhikr","Morning and evening","Believers are encouraged to remember Allah often and glorify Him morning and evening.","Choose a regular moment and reflect on the words you say.","Is a daily target prescribed here?","These passages encourage frequent remembrance without specifying a personal target."],
   ["Reciting the Qur’an","Pace and attention","The passages call for measured recitation and attentive listening.","Read a short passage slowly enough to notice where to pause.","How can I practise listening?","Put distractions aside and listen to one complete passage."],
   ["Repentance","Returning to Allah","The verses encourage sincere repentance, asking forgiveness and turning away from persistent wrongdoing.","Identify the wrong and take a step towards repairing it.","What if another person was harmed?","Consider how to restore their rights as well as seeking forgiveness."],
   ["Sincerity","The purpose of worship","The verses connect devotion to Allah with prayer, worship and the whole of life.","Pause before an act of service and recall why you chose it.","Can an ordinary task have spiritual meaning?","Consider the intention behind caring for your family or doing honest work."],
   ["Showing off","Worship and small kindnesses","Surah Al-Ma‘un brings together neglect of prayer, public displays of piety and withholding small acts of help.","Look for a useful kindness you can offer quietly.","Should I judge someone else’s motives?","Use this passage to examine your own conduct."],
   ["Night worship","Prayer and measured recitation","The passages address the Prophet’s additional night prayer and measured recitation.","Start with a manageable period of voluntary worship.","Must I stay awake all night?","A short period of worship gives you a practical starting point."],
   ["Prayer while travelling","Shortening the prayer","The verses address shortening prayer on a journey and organising congregational prayer in danger.","Consult the Sunnah and your school’s guidance on travel conditions and prayer length.","Does the verse give every travel rule?","It describes a particular setting. The Sunnah supplies further details."],
   ["Blessings on the Prophet","Salawat and peace","Believers are called to ask Allah to bless the Prophet and grant him peace.","Learn a form of salawat from the prayer tradition.","Where can I recognise this practice?","Listen for the blessings recited after the tashahhud."],
   ["Reflection","Night and day","The changing sky and the alternation of night and day invite remembrance and reflection.","Observe a familiar part of creation and consider what you usually overlook.","Where could I begin?","Notice the changing light at the next prayer time."],
   ["Expiation for an oath","When a binding oath is broken","The verse distinguishes casual speech from deliberate oaths and explains expiation.","The options include feeding or clothing ten people in need or freeing an enslaved person. Those unable to do these fast three days.","Can I start with fasting?","The verse reserves fasting for those unable to fulfil the preceding options."],
   ["Helping a debtor","Allowing extra time","The verse calls for giving someone in financial hardship more time and commends forgiving the debt as charity.","Agree on a realistic arrangement in private.","Must the whole debt be cancelled?","The passage distinguishes allowing time from voluntarily waiving repayment."],
   ["Neighbours","Kindness close to home","The verse places kindness to neighbours alongside care for parents, relatives, orphans and people in need.","Offer practical help and respect your neighbour’s privacy.","What might that look like?","Ask whether a neighbour would welcome help with an errand."],
   ["Guarding your tongue","Speech and privacy","The passages warn against mockery, offensive nicknames, spying and backbiting.","Pause before sharing a message about someone else.","Does this apply online?","Forwarding a private screenshot can expose someone just as spoken gossip can."],
   ["Anger and forgiveness","Justice and reconciliation","The verses praise restraint and forgiveness while recognising a proportionate response to harm.","Choose a response that protects rights and avoids escalation.","Does forgiving mean accepting further harm?","You can maintain boundaries and seek justice."],
   ["Putting others first","Giving without expecting a return","The verses praise those who share despite their own need and feed others without seeking repayment.","Share something useful without asking for recognition.","How can I protect someone’s dignity?","Leave the recipient free to accept without feeling indebted."]
 ]);
 add('hadith-worship-',[
   ["Wudu","Learning by watching","Uthman demonstrated how the Prophet washed his hands, rinsed his mouth and nose, washed his face and arms, wiped his head and washed his feet.","Follow the sequence slowly enough for water to reach each area.","What can I learn by watching?","Notice the difference between washing a limb and wiping the head."],
   ["Ghusl","Washing the whole body","Aisha describes washing the hands and performing wudu before completing the full wash.","Make sure water reaches the roots of the hair and the entire body.","Is wudu alone enough here?","The narration describes wudu as part of a full wash."],
   ["Tayammum","Purification with earth","The Prophet showed Ammar a way to purify himself without covering his body in earth.","Learn the method of wiping the face and hands before you need it.","Must earth cover the whole body?","The demonstration corrects that assumption."],
   ["Stillness in prayer","Completing each movement","The Prophet taught a man who prayed too quickly to settle into each posture.","Rise fully after bowing and sit calmly between prostrations.","Which transitions are easy to rush?","Pay attention to standing after bowing and sitting between prostrations."],
   ["The Friday sermon","Listening attentively","Even verbally telling a companion to be quiet can count as idle speech during the sermon.","Silence your phone before the sermon begins.","What if someone starts chatting?","Avoid adding your own conversation."],
   ["Night prayer","Praying in pairs","Ibn Umar relates that night prayer is offered in pairs, with an odd closing rak‘ah as dawn approaches.","Study the practice of Witr in your school alongside this report.","What does praying in pairs mean?","Each pair consists of two rak‘ahs."],
   ["Duha prayer","Two morning rak‘ahs","Abu Dharr reports that every joint calls for charity. Praise and encouraging good are among its forms.","Two rak‘ahs of Duha can fulfil this daily expression of gratitude.","Does Duha replace zakat?","The report concerns everyday gratitude. Zakat remains a separate obligation."],
   ["Nights in Ramadan","The quality of prayer","Aisha describes the beauty and length of the Prophet’s night prayer in Ramadan and at other times.","Give recitation and bowing their due attention.","What stands out beyond the number of units?","Aisha draws attention to the care given to each prayer."],
   ["Suhoor and iftar","Beginning and ending a fast","Anas describes the blessing of suhoor. Sahl reports the virtue of breaking the fast promptly.","Check local dawn and sunset times. A separate report addresses eating or drinking forgetfully.","What if I eat by mistake?","The report directs someone who forgets to continue the fast."],
   ["I‘tikaf","The final ten days","Aisha reports that the Prophet regularly observed retreat in the last ten days of Ramadan until his death.","Make arrangements for worship and your responsibilities beforehand.","What makes this period distinctive?","The report describes a recurring practice of the Prophet."],
   ["Fasting in Shawwal","Six additional days","Abu Ayyub reports the reward of following Ramadan with six days of fasting in Shawwal.","Distinguish voluntary fasts from days owed for Ramadan.","How should I log these days?","Choose voluntary fasting for Shawwal and make-up fasting for a day owed."],
   ["Zakat","A duty towards others","Mu‘adh was instructed to teach the duty of zakat when sent to Yemen, after explaining prayer.","Consider both who owes zakat and who can receive it.","What does the report teach about distribution?","It connects those with wealth to those in need in their community."],
   ["Charity","Even half a date","The Prophet encouraged protection from the Fire through even a small gift.","Give what you can without belittling a modest contribution.","What if I have very little?","The example of half a date makes room for small acts of generosity."],
   ["Hajj and Umrah","Forgiveness and reward","The reports describe expiation between two visits for Umrah and the reward for an accepted Hajj.","Prepare for the journey by learning its rites and practising patience.","Does conduct matter during Hajj?","The reports also address speech and behaviour on pilgrimage."],
   ["Tawaf and sa‘i","The Prophet’s sequence","Ibn Umar describes tawaf, prayer behind the Station of Ibrahim and walking between Safa and Marwah.","Learn the landmarks and distinguish the two routes.","Where does sa‘i take place?","Between Safa and Marwah."],
   ["Eid sacrifice","The order on Eid morning","Al-Bara reports that the Eid prayer preceded the sacrifice.","Confirm the appropriate local time before arranging a sacrifice.","Why does the order matter?","The narration distinguishes an ordinary slaughter from the Eid rite."],
   ["Vows","Obedience and limits","Aisha reports that a vow to obey Allah should be fulfilled and a vow to disobey Him should not be carried out.","Clarify what you promised before acting.","Does making a vow make a wrongful act permissible?","A vow cannot make disobedience an act of devotion."],
   ["Supplication in prostration","Closeness to Allah","Abu Hurayrah reports that prostration is a moment of particular closeness to Allah and encourages abundant supplication.","Learn a short supplication used in prostration.","How can I make time for it?","Settle into the posture before reciting."],
   ["Glorifying Allah","Daily remembrance","Abu Hurayrah reports the promise of forgiveness associated with saying Subhan Allahi wa bihamdih a hundred times in a day.","Recall the meaning as you count praises.","What does the phrase express?","It combines glorifying Allah with praising Him."],
   ["Learning the Qur’an","Sharing what you learn","Uthman reports praise for those who learn the Qur’an and teach it.","Practise a passage with a qualified teacher before helping someone else.","What can a beginner do?","Learn a short passage accurately and review it regularly."],
   ["Sayyid al-Istighfar","Asking for forgiveness","The supplication recognises Allah’s blessings and the worshipper’s failings before asking for forgiveness.","Read the full supplication in the Dhikr section.","What should I reflect on?","Recall a blessing and a wrong you want to put right."],
   ["Actions and intentions","Why a person acts","Umar relates how the same journey can have different spiritual significance depending on the traveller’s aim.","Consider what you hope to achieve before starting an act of worship.","Can two similar actions differ in value?","The report uses migration to show how purpose matters."],
   ["Consistency","Small, lasting deeds","Aisha reports the importance of moderation and regular deeds, however small.","Choose a practice that fits a busy day.","What makes a routine manageable?","Choose a step you can repeat without neglecting your duties."],
   ["Istikharah","Seeking guidance","Jabir describes two voluntary rak‘ahs followed by a supplication asking Allah to guide a decision.","Gather information and consult trustworthy people as you pray.","Must I wait for a dream?","The report teaches prayer and supplication without requiring a dream."],
   ["Voluntary prayer at home","Making space for worship","Ibn Umar reports encouragement to offer some prayers at home.","Set aside a quiet place for voluntary prayer.","Which prayers are in view?","Consider voluntary prayers alongside the guidance on congregational worship."],
   ["Qiyam in Ramadan","Faith and hope","The report promises forgiveness to those who stand in prayer during Ramadan with faith and hope of reward from Allah.","Recall that intention when you begin the night prayer.","What attitude does the report emphasise?","Faith and looking to Allah for reward."],
   ["Three fasts a month","A regular voluntary practice","Abu Hurayrah recalls advice to fast three days monthly, offer Duha and pray Witr before sleeping.","Plan suitable days in the fasting journal.","Is this a make-up fast?","These are voluntary days. Record fasts you owe separately."],
   ["Zakat al-Fitr","Before the Eid prayer","Ibn Umar describes a sa‘ of dates or barley and delivery before people leave for Eid prayer.","Check local guidance on the measure and arrange delivery in time.","Why plan ahead?","The recipient should receive the gift in time for Eid."],
   ["Giving privately","Discretion in charity","A person who gives with exceptional discretion is among the seven groups described in this report.","Protect the recipient’s name and circumstances.","Can I share a photo of the donation?","Consider whether it would reveal someone’s identity or hardship."],
   ["Patience in supplication","When an answer takes time","The narration cautions against concluding too quickly that a prayer has gone unanswered.","Keep asking Allah while taking the practical steps available to you.","May I speak honestly about worry?","The linked supplication names worry and grief directly."],
   ["A bond of faith","Wanting good for others","Anas connects faith with wanting for a fellow believer the good you want for yourself.","Think of an opportunity you could share.","Where could I start?","Pass on useful information to someone who needs it."],
   ["Everyday charity","Help, kindness and fairness","Reconciling people fairly, helping with a load, speaking kindly and clearing a path are forms of charity.","Look for a small way to make someone’s day easier.","Can care itself be charity?","The companion report highlights caring for an orphan."],
   ["Neighbours and guests","Hospitality and speech","The report links faith with avoiding harm to neighbours, honouring guests and speaking well.","Consider the impact of your words and actions at home.","What if I have nothing helpful to say?","The report recognises silence as an option."],
   ["Strength in anger","Self-control","The Prophet describes strength in terms of self-control when angry.","Pause before replying to hurtful words.","What is a practical sign of restraint?","You can choose when and how to reply."],
   ["Family ties","Staying connected","Anas relates maintaining family bonds to blessings in provision and life.","Consider a safe, appropriate way to reach out to a relative.","What if contact feels one-sided?","A second narration describes keeping ties even when the other person has stopped reciprocating."]
 ]);
 add('psychology-',[
   ["The meaning of worship","Purpose in everyday life","Worship can give the day a purpose beyond finishing tasks.","Think about the care you put into helping someone.","Three US cohorts linked attendance at religious services with purpose and social ties. The study cannot establish causation.","Choose one value you want to express today.","How can I put a value into practice?","If generosity matters to you, set aside time to listen to someone.","Worship and well-being"],
   ["Attention in prayer","Returning to the words","Khushu‘ involves humble attention before Allah.","Notice when your thoughts wander and gently return to the words.","A review of salah and health discusses attention and spiritual experiences. It offers no guarantee of relief from anxiety or substitute for treatment.","Recall the meaning of one phrase before prayer.","What if my to-do list keeps coming to mind?","Write down one reminder before prayer and return your attention to the recitation.","Salah and health"],
   ["Dhikr and stillness","Remembering Allah","Dhikr gives you words for remembering Allah even when feelings are unsettled.","Say a familiar phrase and notice its meaning.","Studies link supportive religious coping with adjustment to stress. They cannot identify a repetition count that relieves anxiety.","Allow yourself to finish without checking how calm you feel.","What if feeling calm becomes another task?","Return to your intention to remember Allah. Feelings can change in their own time.","Religious coping and stress"],
   ["Listening to the Qur’an","Making room for emotion","Listening can evoke awe, sadness or comfort.","Choose a short passage and listen without multitasking.","A review found reduced anxiety in many studies but called for stronger controlled trials. Short-term relief does not establish treatment for an anxiety disorder.","Notice one phrase that stayed with you.","Why do I sometimes feel sad?","A passage can bring memories to mind. Give yourself space to reflect.","Qur’an listening and anxiety"],
   ["Dua and trust","Acting amid uncertainty","Tawakkul combines reliance on Allah with taking the steps open to you.","After making dua, identify one action within your control.","A review of 49 studies linked spiritual support with better adjustment. Feeling constantly punished was associated with more distress.","Separate what you can do from what remains uncertain.","What if I keep revisiting a worry?","Write down the next practical step and when you will revisit it.","Religious coping and stress"],
   ["Patience and grief","Living with loss","Sabr leaves room for tears and missing someone.","Remember a loved one in dua or share a memory with a friend.","Some Christian participants in a US study sought more support when grief was intense. The findings cannot establish harm from support or generalise to all faiths.","Plan a quiet moment on a difficult day.","What if Eid makes the loss feel sharper?","Tell someone you trust what would help, even if it is simply company.","Spiritual and social support in bereavement"],
   ["When peace feels distant","Worship in difficult times","Distress is no measure of the sincerity of your prayer.","Give yourself permission to ask for help.","Researchers distinguish spiritual comfort from spiritual struggle. The findings give no grounds for blaming someone for their distress.","If distress persists or disrupts daily life, speak to a qualified professional.","What if someone just tells me to pray more?","Explain what you need, such as a listening ear or help arranging an appointment.","Religious coping and stress"],
   ["Intrusive doubts in worship","Recognising scrupulosity","An unwanted thought can feel upsetting even when it conflicts with your values.","Notice when fear drives repeated washing or checking that disrupts your day.","The International OCD Foundation highlights distress and interference with daily life. A passing doubt alone cannot establish a diagnosis.","Seek an OCD-informed clinician and a trusted religious adviser if needed.","How can I support a relative?","Listen without judgement and offer help finding appropriate support.","International OCD Foundation • Scrupulosity in Islam"],
   ["Gratitude","Noticing small gifts","Gratitude can coexist with hardship.","Remember a small kindness and thank the person who offered it.","A review of 64 controlled studies reported improvements on some measures. The studies involved different practices and did not isolate religious gratitude.","Name one specific thing you appreciated.","What if nothing comes to mind today?","Acknowledge that the day was hard. You can return to the exercise later.","Gratitude practices"],
   ["Fasting and patience","The pause before responding","Fasting invites care with speech as well as restraint in eating.","If an argument starts near iftar, suggest returning to it later.","A review of 11 studies of different fasting practices found fewer symptoms in some groups. It cannot promise the same effect from Ramadan fasting or establish it as treatment.","Consider how you want to speak when tired.","What can I say during a disagreement?","Try asking to continue after iftar when you can listen more carefully.","Fasting and mental health"],
   ["Worship and belonging","A place in the congregation","Shared worship creates occasions to recognise and welcome others.","Greet someone who has arrived alone.","Attendance and social ties were associated in three US cohorts. The study covered different religious settings and cannot guarantee relief from loneliness.","Offer an invitation without pressure.","How can I welcome a newcomer?","Introduce yourself and offer to show them around.","Religious participation and social ties"],
   ["Charity and compassion","Giving within your means","A gift has value even when the giver feels no immediate emotional reward.","Choose a form of help that respects the recipient’s wishes.","A meta-analysis found a small average association between helping and well-being that varied by context. It did not specifically measure zakat.","Consider a gift of time or attention.","What if I cannot meet every request?","Be clear about what you can offer and avoid promises you cannot keep.","Helping and well-being"],
   ["Building a routine","A cue for remembrance","A regular time can help you remember an intention.","Pair a brief voluntary practice with something you already do.","A review of 20 studies found wide variation in how long health habits took to form. It did not study worship.","Choose one reminder that fits your day.","What if my plan falls apart after a week?","Review where it became difficult and choose a smaller voluntary step.","Habit formation"],
   ["Starting again","Returning after a break","A missed day need not define your next choice.","Restart a voluntary practice at the next opportunity.","A review of 56 controlled studies found small to moderate benefits for some symptoms from self-compassion practices. It did not assess religious obligations or acceptance.","Speak to yourself as kindly as you would to a friend.","What if a gap in my record discourages me?","Focus on today’s step. Ask separately about any duties you need to make up.","Self-compassion interventions"],
   ["Comparing yourself with others","Your own circumstances","Visible achievements tell you little about another person’s circumstances.","Notice what you admire and consider a step that suits your life.","Studies of self-compassion examine how people respond to their own difficulties. They cannot rank anyone’s worship.","Look for progress without a leaderboard.","What if someone else’s success makes me sad?","Acknowledge the feeling and choose a goal within your own reach.","Self-compassion interventions"],
   ["Anger and composure","Choosing a response","Restraint creates space to respond with care.","Take a pause before continuing a difficult conversation.","A meta-analysis found that activities reducing physical arousal generally helped with anger. The findings cover a range of practices.","Notice your first signs of tension.","How do I return after a pause?","Say what you heard and ask whether you understood correctly.","Anger management"],
   ["Forgiveness and boundaries","Making room for safety","Forgiveness and restored trust can follow different paths.","You can maintain distance when contact feels unsafe.","Research on forgiveness-focused therapy concerns people choosing to work on forgiveness. It places no obligation on someone to reconcile.","Consider what boundary would protect you.","Must I trust someone immediately after an apology?","Trust can take time and consistent changes in behaviour.","Forgiveness-focused therapies"],
   ["Loneliness and connection","Reaching out","Feeling lonely can be painful even in a crowded gathering.","Invite one person to join you for a walk or a meal.","A review of 280 studies found limitations in the evidence for different approaches. Joining a group alone may be insufficient.","Think of someone you can approach comfortably.","What if my invitation is declined?","One scheduling conflict tells you little about the relationship. Try another time if appropriate.","Loneliness interventions"],
   ["Nature and contemplation","Noticing creation","Changes in light, sound and seasons offer occasions for reflection.","Pause to look at a tree or the sky.","A review studied gardening, walking and outdoor activities. These programmes differ from religious contemplation.","Observe one detail you usually miss.","What if I cannot go outside?","Watch the changing light through a window or examine a leaf indoors.","Nature-based activities"],
   ["Decisions and istikharah","Seeking what is good","Istikharah invites you to seek Allah’s guidance when facing a choice.","Gather facts, consult someone you trust and pray.","Research on religious coping and stress cannot predict the right decision or establish a promise of a dream.","Write down the reasons for your next step.","What if I still feel uncertain?","Review any missing information and seek advice where it would help.","Religious coping and stress"]
 ]);
 Object.assign(entries,{
  "namaz": {
    "title": "Essentials of salah",
    "summary": "Preparation and the pillars of prayer",
    "body": [
      "Check the time, purify yourself with wudu or ghusl as needed, and ensure your clothes, body and prayer space are clean. Cover the required parts of the body, face the qiblah and form your intention.",
      "Begin with the opening takbir. Stand for obligatory prayer if able. Recitation, bowing, prostration and the final sitting are among the essential elements. Schools differ in classification. Prostrations for forgetfulness alone cannot replace an omitted pillar."
    ],
    "differences": []
  },
  "tadil": {
    "title": "Stillness in prayer",
    "summary": "Settling into each posture",
    "body": [
      "Stand upright after bowing and sit between the two prostrations. Allow the body to settle. Diyanet describes a pause long enough to say Subhan Allah once."
    ],
    "differences": [
      "Hanafi • The preferred position classifies this as wajib.",
      "Shafi‘i, Maliki and Hanbali • It is classified as fard."
    ]
  },
  "sehiv": {
    "title": "Sujud al-sahw",
    "summary": "Prostrations for forgetfulness",
    "body": [
      "In the Hanafi school, inadvertently omitting or delaying a wajib act, or delaying a pillar, may require these prostrations. An omitted pillar still needs to be performed.",
      "In the Hanafi procedure described here, recite the tashahhud in the final sitting, give salam to the right and prostrate twice. Sit again for the tashahhud, blessings and supplications, then finish with salam. Timing and reasons vary by school."
    ],
    "differences": []
  },
  "kunut": {
    "title": "Witr and qunut",
    "summary": "Supplication during prayer",
    "body": [
      "Qunut is a supplication within prayer. Its timing and status in Witr and Fajr vary by school."
    ],
    "differences": [
      "Hanafi • Qunut in Witr is wajib.",
      "Shafi‘i • It is Sunnah in Fajr and in Witr during the second half of Ramadan.",
      "Maliki • It is Sunnah in Fajr.",
      "Hanbali • It is Sunnah in Witr."
    ]
  },
  "abdest": {
    "title": "How to perform wudu",
    "summary": "A step-by-step guide",
    "body": [
      "Make your intention and begin in Allah’s name. Wash your hands, rinse your mouth and nose, then wash your face and arms up to and including the elbows.",
      "Wipe your head and wash your feet including the ankles. Make sure water reaches every area that must be washed."
    ],
    "differences": []
  },
  "abdest-farz": {
    "title": "Wudu across the schools",
    "summary": "Which steps are required?",
    "body": [
      "The core actions are washing the face and arms, wiping the head and washing the feet. The schools differ on several details."
    ],
    "differences": [
      "Hanafi • Wiping a quarter of the head suffices.",
      "Shafi‘i • Intention and order are required. Wiping part of the head suffices.",
      "Maliki • Intention, rubbing, continuity and wiping the entire head are required.",
      "Hanbali • Order and continuity are required. The face includes the mouth and nose. The preferred view requires wiping the whole head."
    ]
  },
  "abdest-dokunma": {
    "title": "Does physical contact break wudu?",
    "summary": "Skin contact and ritual purity",
    "body": [
      "The effect on ritual purity is a separate question from whether the contact itself is permissible."
    ],
    "differences": [
      "Hanafi • Touch alone between a man and a woman does not invalidate wudu.",
      "Shafi‘i • Direct skin contact between a man and a woman with no permanent impediment to marriage invalidates wudu. Hair and nails are excluded."
    ]
  },
  "gusul": {
    "title": "When is ghusl required?",
    "summary": "Major ritual purification",
    "body": [
      "Ghusl is required after intercourse, after a wet dream with seminal discharge and when menstruation or postnatal bleeding ends.",
      "Make your intention and begin in Allah’s name. Wash your hands and remove any impurity. Rinse your mouth and nose, perform wudu and wash the entire body. In the Hanafi school the mouth, nose and whole body must be washed."
    ],
    "differences": []
  },
  "gusul-fark": {
    "title": "Ghusl across the schools",
    "summary": "Intention and washing",
    "body": [
      "Water must reach the entire body. Schools differ on which additional acts are essential."
    ],
    "differences": [
      "Hanafi • Intention is Sunnah. Rinsing the mouth and nose is obligatory.",
      "Shafi‘i and Maliki • Intention is obligatory. Rinsing the mouth and nose is Sunnah.",
      "Maliki • Rubbing the body is also required."
    ]
  },
  "oruc": {
    "title": "Who must fast and when?",
    "summary": "From dawn to sunset",
    "body": [
      "Fasting in Ramadan is obligatory for Muslims who meet the conditions. With the intention to fast, abstain from food, drink and sexual relations from true dawn until sunset. Finish suhoor by dawn, well before sunrise.",
      "Illness and travel may allow someone to make up days later. Lasting inability may call for fidyah. Making up a fast, fidyah and expiation each have specific conditions."
    ],
    "differences": []
  },
  "oruc-niyet": {
    "title": "Intending to fast",
    "summary": "When to make your intention",
    "body": [
      "The decision in your heart is enough. Getting up for suhoor in order to fast counts as intention. You need no spoken formula.",
      "In the Hanafi school, make the intention before dawn for make-up fasts, expiation and vows without a set date. A later intention may be valid under certain conditions for Ramadan, fixed-date vows and voluntary fasts. Making the intention before dawn each day covers these cases."
    ],
    "differences": [
      "Shafi‘i • Make the intention during the night before dawn for every obligatory fast."
    ]
  },
  "oruc-kaza": {
    "title": "Making up missed fasts",
    "summary": "Choosing suitable days",
    "body": [
      "Make up missed Ramadan days when able. They need not be consecutive. Avoid the first day of Eid al-Fitr and all four days of Eid al-Adha.",
      "An ongoing valid excuse differs from delaying when able to fast."
    ],
    "differences": [
      "Hanafi • Reaching the next Ramadan does not itself add fidyah.",
      "Shafi‘i • Delaying until the next Ramadan without a valid excuse requires fidyah as well as making up the days."
    ]
  },
  "fidye": {
    "title": "Fidyah for missed fasts",
    "summary": "When fasting remains impossible",
    "body": [
      "Fidyah applies when advanced age or lasting illness prevents both fasting and making up the days later. A person able to fast cannot simply pay instead.",
      "One fidyah is due per day, using the current measure for zakat al-fitr. For temporary illness the usual course is to make up the days after recovery."
    ],
    "differences": []
  },
  "zekat": {
    "title": "When is zakat due?",
    "summary": "Nisab and the lunar year",
    "body": [
      "Nisab is the minimum threshold of wealth. Consider essential needs, debts and the kind of property held.",
      "In Hanafi guidance, cash and trading goods generally require the threshold and a lunar year. Other assets have different rules. Intend zakat and transfer ownership to an eligible recipient."
    ],
    "differences": []
  },
  "zekat-alici": {
    "title": "Who can receive zakat?",
    "summary": "The eight categories",
    "body": [
      "Qur’an 9:60 lists the poor, the needy, zakat administrators, those whose hearts are to be reconciled, people to be freed, debtors, those in Allah’s cause and stranded travellers.",
      "Each category has a specific legal scope. Check eligibility before counting a charitable payment as zakat."
    ],
    "differences": []
  },
  "zekat-borc": {
    "title": "Debts and zakat",
    "summary": "Which payments count?",
    "body": [
      "Diyanet distinguishes long-term debt from instalments already due or payable during the relevant year. Its guidance deducts the latter rather than the entire balance."
    ],
    "differences": [
      "Hanafi • Debt may be deductible, with differences over its scope.",
      "Shafi‘i • The well-known view holds that debt does not remove the duty of zakat."
    ]
  },
  "fitre": {
    "title": "Zakat al-Fitr",
    "summary": "Giving before Eid",
    "body": [
      "This gift supports people in need at Ramadan’s end. In Hanafi guidance, someone with nisab beyond essential needs and debts pays for themselves and dependent minor children.",
      "Give before the Eid prayer if possible. It may be given during Ramadan. Check the current local amount separately from annual zakat on wealth."
    ],
    "differences": [
      "Shafi‘i • Delaying beyond sunset on the first day of Eid without an excuse is not permitted."
    ]
  },
  "kurban-hukum": {
    "title": "The Eid sacrifice",
    "summary": "Who offers udhiyah?",
    "body": [
      "This act of worship requires an eligible animal, intention and the proper time. The rules for pilgrimage offerings and vows differ. Donating the price alone does not perform the sacrifice."
    ],
    "differences": [
      "Hanafi • It is wajib for those meeting the conditions.",
      "Shafi‘i, Maliki and Hanbali • Generally an emphasised Sunnah."
    ]
  },
  "kurban-yas": {
    "title": "Age of the animal",
    "summary": "Minimum ages in lunar years",
    "body": [
      "Diyanet specifies five completed years for camels, two for cattle and buffalo, and one for sheep and goats.",
      "A sheep at least six months old may qualify if as developed as a yearling. This exception does not extend to goats, cattle or camels."
    ],
    "differences": []
  },
  "kurban-vekalet": {
    "title": "Appointing a representative",
    "summary": "Arranging a sacrifice elsewhere",
    "body": [
      "You can authorise someone verbally or in writing, including by phone or online. They may arrange the sacrifice in another city or country.",
      "Make the purpose of the authorisation explicit and ensure that the sacrifice meets the required conditions."
    ],
    "differences": []
  },
  "hac": {
    "title": "Performing Hajj",
    "summary": "Ability and essential rites",
    "body": [
      "Hajj is due once in a lifetime for Muslims who meet its conditions. Consider finances, physical ability and safety on the journey.",
      "Ihram is a state with specific restrictions. Standing at Arafat and Tawaf al-Ifadah are central rites. Learn the sequence for your form of Hajj, including sa‘i, Muzdalifah, Mina, offerings and hair cutting."
    ],
    "differences": []
  },
  "umre": {
    "title": "Performing Umrah",
    "summary": "The shorter pilgrimage",
    "body": [
      "Enter ihram, circle the Kaaba seven times and complete seven lengths between Safa and Marwah. Leave ihram by shaving or trimming the hair as appropriate. Umrah does not include standing at Arafat."
    ],
    "differences": [
      "Hanafi and Maliki • Umrah is Sunnah.",
      "Shafi‘i and Hanbali • It is obligatory once for those meeting the conditions."
    ]
  },
  "tavaf": {
    "title": "Wudu during tawaf",
    "summary": "Ritual purity while circling the Kaaba",
    "body": [
      "Begin tawaf with wudu and try to maintain it. The consequences of losing wudu depend on how your school classifies it."
    ],
    "differences": [
      "Hanafi • Wudu is wajib for tawaf.",
      "Shafi‘i, Maliki and Hanbali • Wudu is a condition for validity."
    ]
  },
  "teyemmum": {
    "title": "Tayammum",
    "summary": "Purification without water",
    "body": [
      "Tayammum can replace wudu or ghusl when water is unavailable or cannot be used. Convenience alone is insufficient.",
      "In the Hanafi method, make your intention, touch clean earth and wipe your face. Touch it again and wipe the arms including the elbows. What breaks wudu also breaks tayammum, as does regaining access to usable water."
    ],
    "differences": []
  },
  "adak": {
    "title": "A vowed sacrifice",
    "summary": "Fulfilling a promise",
    "body": [
      "A binding vow to offer a sacrifice must be fulfilled. If conditional, the obligation begins when the condition is met.",
      "Under the guidance cited here, distribute the meat to people in need. The person who made the vow, their spouse, direct ancestors and descendants, and wealthy people may not eat it."
    ],
    "differences": []
  },
  "itikaf": {
    "title": "I‘tikaf",
    "summary": "Spiritual retreat",
    "body": [
      "I‘tikaf means staying in a mosque with the intention of worship. The Sunnah gives special prominence to the last ten days of Ramadan.",
      "A vowed retreat differs from a voluntary one. Schools differ on duration, fasting and the place of retreat. Check the requirements of your school."
    ],
    "differences": []
  }
});
 function localize(r){
   const entry=entries[r.id];
   const out={...r,...entry,artKey:r.kind?r.title:r.id,kind:kinds[r.kind]};
   if(r.reports){
     out.reports=r.reports.map(ref=>({...ref,label:(ref.book==='muslim'?'Sahih Muslim ':'Sahih al-Bukhari ')+ref.url.split(':').pop()}));
     out.source=out.reports[0].label;
   }else if(!r.sections){
     out.source=r.refs?'Diyanet • Qur’an commentary '+r.refs[0].join(':'):(r.source.startsWith('TDV')?'TDV Encyclopaedia of Islam':'Diyanet')+' • '+entry.title;
   }
   return out;
 }
 return {groups,localize,entries};
})();
