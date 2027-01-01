(()=>{
const filters={all:'All',imams:'Sunni imams',rivayet:'Early reports',dirayet:'Reason and theology',language:'Language and rhetoric',ahkam:'Law',modern:'Modern era'};
const schools={'imam-ebu-hanife':'Hanafi','imam-malik':'Maliki','imam-safii':'Shafi‘i','imam-ahmed':'Hanbali'};
const profiles={
 "taberi": {
  "name": "Al-Tabari",
  "fullname": "Abu Ja‘far Muhammad ibn Jarir al-Tabari",
  "region": "Amul, Rayy and Baghdad",
  "summary": "A historian who weighed competing interpretations of the Qur’an.",
  "bio": [
   "From his home in Amul, al-Tabari travelled in search of teachers before settling in Baghdad. The same concern with how accounts reached him shaped both his history and his commentary.",
   "When early authorities disagree, he sets their readings side by side. He then asks which reading best fits Arabic usage, the surrounding verses and the evidence of transmission."
  ],
  "importance": "His commentary preserves early disagreements as well as his reasons for preferring one explanation.",
  "works": [
   {
    "title": "Jami‘ al-Bayan",
    "type": "Tafsir",
    "description": "Early reports, variant readings and al-Tabari’s assessment of the evidence."
   },
   {
    "title": "History of the Prophets and Kings",
    "type": "History",
    "description": "A chronicle that often preserves several accounts of the same event."
   }
  ]
 },
 "maturidi": {
  "name": "Al-Maturidi",
  "fullname": "Abu Mansur Muhammad ibn Muhammad al-Maturidi",
  "region": "Samarkand",
  "summary": "A Hanafi theologian who explored how reason helps us understand revelation.",
  "bio": [
   "Al-Maturidi worked in the Hanafi scholarly circles of Samarkand. His writings engage with religious and philosophical debates in Central Asia.",
   "He distinguishes what can be established about a verse from what an interpreter may reasonably propose. That distinction leaves room for more than one plausible reading."
  ],
  "importance": "His approach to faith, knowledge and human responsibility shaped the Maturidi school of Sunni theology.",
  "works": [
   {
    "title": "Ta’wilat al-Qur’an",
    "type": "Tafsir",
    "description": "Explores theological and legal questions raised by individual verses."
   },
   {
    "title": "Kitab al-Tawhid",
    "type": "Theology",
    "description": "Examines knowledge, divine unity and the grounds for belief."
   }
  ]
 },
 "zemahseri": {
  "name": "Al-Zamakhshari",
  "fullname": "Abu al-Qasim Mahmud ibn Umar al-Zamakhshari",
  "region": "Khwarazm and Mecca",
  "summary": "A grammarian who showed how a change in word order can change emphasis.",
  "bio": [
   "Born in Khwarazm, he devoted much of his life to Arabic language and literature. His years in Mecca earned him the name Jar Allah, neighbour of the Sacred House.",
   "His commentary often takes the form of a question and answer. Why does this verse use a particular construction? What would be lost if the words were rearranged?"
  ],
  "importance": "Scholars who disputed his Mu‘tazili theology still drew on his remarkably close reading of Arabic rhetoric.",
  "works": [
   {
    "title": "Al-Kashshaf",
    "type": "Tafsir",
    "description": "A study of grammar, imagery and rhetorical effect in the Qur’an."
   },
   {
    "title": "Asas al-Balagha",
    "type": "Lexicography",
    "description": "A dictionary illustrating literal and figurative uses of words."
   },
   {
    "title": "Muqaddimat al-Adab",
    "type": "Language",
    "description": "A handbook for learners of Arabic vocabulary and grammar."
   }
  ]
 },
 "fahreddin-razi": {
  "name": "Fakhr al-Din al-Razi",
  "fullname": "Abu Abd Allah Muhammad ibn Umar al-Razi",
  "region": "Rayy and Herat",
  "summary": "A theologian who turned difficult verses into sustained inquiries.",
  "bio": [
   "Al-Razi studied in Rayy and taught across several centres of scholarship. His interests ranged from Shafi‘i law to philosophy and the natural sciences.",
   "He frequently sets out objections before developing a reply. Following the argument means distinguishing the view he is testing from the conclusion he reaches."
  ],
  "importance": "His commentary offers an unusually detailed record of the intellectual questions Muslim scholars brought to the Qur’an.",
  "works": [
   {
    "title": "Mafatih al-Ghayb",
    "type": "Tafsir",
    "description": "Also known as the Great Commentary, it explores connections between verses and debates about their meaning."
   },
   {
    "title": "Al-Mahsul",
    "type": "Legal theory",
    "description": "Examines the evidence behind legal rulings."
   },
   {
    "title": "Muhassal Afkar al-Mutaqaddimin",
    "type": "Theology",
    "description": "Surveys arguments advanced by earlier thinkers."
   }
  ]
 },
 "kurtubi": {
  "name": "Al-Qurtubi",
  "fullname": "Abu Abd Allah Muhammad ibn Ahmad al-Qurtubi",
  "region": "Córdoba and Egypt",
  "summary": "A Maliki jurist known for comparing legal readings of the Qur’an.",
  "bio": [
   "After leaving Córdoba, al-Qurtubi continued his studies in Egypt. His writing reflects a lifelong interest in hadith, worship and ethical conduct.",
   "He divides a verse into questions. A discussion may begin with the meaning of a word, move to a Prophetic report and end with a comparison of legal opinions."
  ],
  "importance": "His work lets readers trace how jurists arrived at different rulings from a shared text.",
  "works": [
   {
    "title": "Al-Jami‘ li-Ahkam al-Qur’an",
    "type": "Tafsir",
    "description": "A complete commentary with particular attention to law and practice."
   },
   {
    "title": "Al-Tadhkira",
    "type": "Afterlife",
    "description": "Collects reports and reflections on death and resurrection."
   }
  ]
 },
 "beydavi": {
  "name": "Al-Baydawi",
  "fullname": "Nasir al-Din Abd Allah ibn Umar al-Baydawi",
  "region": "Shiraz and Tabriz",
  "summary": "A judge and teacher whose concise commentary became a classroom text.",
  "bio": [
   "Al-Baydawi served as a judge in Shiraz. His training in Shafi‘i law and theology informed his work as a commentator.",
   "He draws together grammar, variant readings and theology in a few lines. Later teachers wrote extensive glosses to unpack the arguments behind those brief observations."
  ],
  "importance": "Generations of students encountered the classical debates about Qur’anic language through his commentary.",
  "works": [
   {
    "title": "Anwar al-Tanzil",
    "type": "Tafsir",
    "description": "A concise discussion of wording, readings and interpretation."
   },
   {
    "title": "Minhaj al-Wusul",
    "type": "Legal theory",
    "description": "Outlines principles of legal reasoning."
   },
   {
    "title": "Tawali‘ al-Anwar",
    "type": "Theology",
    "description": "Introduces key questions in systematic theology."
   }
  ]
 },
 "ebu-hayyan": {
  "name": "Abu Hayyan al-Andalusi",
  "fullname": "Athir al-Din Muhammad ibn Yusuf Abu Hayyan",
  "region": "Granada and Cairo",
  "summary": "An Andalusian specialist in Arabic grammar and Qur’anic readings.",
  "bio": [
   "Abu Hayyan trained in al-Andalus before travelling east. In Cairo he taught Arabic and studied how the Qur’an was recited and transmitted.",
   "He examines how the grammatical role of a word affects the sense of a passage. He also tests earlier commentators’ explanations against established Arabic usage."
  ],
  "importance": "His work is a rich guide to the relationship between recitation, syntax and meaning.",
  "works": [
   {
    "title": "Al-Bahr al-Muhit",
    "type": "Tafsir",
    "description": "Compares readings and the grammatical analyses they support."
   },
   {
    "title": "Irtishaf al-Darab",
    "type": "Grammar",
    "description": "A wide-ranging treatment of Arabic morphology and syntax."
   }
  ]
 },
 "ibn-kesir": {
  "name": "Ibn Kathir",
  "fullname": "Abu al-Fida Isma‘il ibn Umar ibn Kathir",
  "region": "Busra and Damascus",
  "summary": "A historian and hadith scholar who read verses alongside related passages.",
  "bio": [
   "Ibn Kathir grew up in Damascus, where he studied hadith, law and history. His training in the transmission of reports is especially visible in his commentary.",
   "He first looks for other verses that illuminate the passage, then considers Prophetic reports and explanations from the earliest generations. He sometimes challenges stories transmitted about earlier prophets."
  ],
  "importance": "His work helps readers distinguish the Qur’anic account from the additional material found in later narratives.",
  "works": [
   {
    "title": "Tafsir al-Qur’an al-‘Azim",
    "type": "Tafsir",
    "description": "Connects verses with parallel passages and early reports."
   },
   {
    "title": "Al-Bidaya wa’l-Nihaya",
    "type": "History",
    "description": "A universal history that includes accounts of prophets and later Muslim communities."
   }
  ]
 },
 "alusi": {
  "name": "Al-Alusi",
  "fullname": "Shihab al-Din Mahmud ibn Abd Allah al-Alusi",
  "region": "Baghdad",
  "summary": "A Baghdadi mufti who brought centuries of commentary into conversation.",
  "bio": [
   "Al-Alusi taught and issued legal opinions in Baghdad. A journey to Istanbul also brought him into contact with scholars at the Ottoman capital.",
   "He compares earlier interpretations, considers their grammar and theology, and often closes a discussion with spiritual reflections on the passage."
  ],
  "importance": "His commentary gives readers a way into several distinct traditions of interpretation within a single work.",
  "works": [
   {
    "title": "Ruh al-Ma‘ani",
    "type": "Tafsir",
    "description": "Brings together transmitted reports, linguistic analysis and spiritual readings."
   },
   {
    "title": "Ghara’ib al-Ightirab",
    "type": "Travel writing",
    "description": "Recounts experiences and scholarly encounters on his journey."
   }
  ]
 },
 "elmalili": {
  "name": "Elmalılı Hamdi Yazır",
  "fullname": "Muhammed Hamdi Yazır",
  "region": "Elmalı and Istanbul",
  "summary": "A Turkish scholar best known for his extensive Qur’an commentary.",
  "bio": [
   "Yazır moved from Elmalı to Istanbul to study and later taught law and philosophy. He undertook his major commentary in the early years of the Turkish Republic.",
   "He discusses how to convey Qur’anic Arabic in Turkish and where a rendering needs further explanation. He also engages with philosophical questions of his own time."
  ],
  "importance": "His work helped shape the language in which modern Turkish readers discuss the Qur’an.",
  "works": [
   {
    "title": "Hak Dini Kur’an Dili",
    "type": "Tafsir",
    "description": "A Turkish rendering of the Qur’an with extensive commentary."
   },
   {
    "title": "Irshad al-Akhlaf",
    "type": "Law",
    "description": "Explains the law governing charitable endowments."
   },
   {
    "title": "Metâlib ve Mezâhib",
    "type": "Philosophy",
    "description": "A translation with commentary on the history of philosophy."
   }
  ]
 },
 "begavi": {
  "name": "Al-Baghawi",
  "fullname": "Abu Muhammad al-Husayn ibn Mas‘ud al-Baghawi",
  "region": "Khurasan",
  "summary": "A Shafi‘i scholar who made early reports accessible to students.",
  "bio": [
   "Al-Baghawi studied law and hadith in Khurasan. He devoted much of his writing to arranging material that students might otherwise encounter across many works.",
   "In his commentary he selects earlier explanations and relates them to the language of the verse. His hadith collections show how he understood the connection between a report and its practical use."
  ],
  "importance": "He gave later readers a concise route into the early tradition of transmitted commentary.",
  "works": [
   {
    "title": "Ma‘alim al-Tanzil",
    "type": "Tafsir",
    "description": "A selection of early explanations and readings."
   },
   {
    "title": "Sharh al-Sunna",
    "type": "Hadith",
    "description": "Explains reports alongside questions of belief and law."
   },
   {
    "title": "Masabih al-Sunna",
    "type": "Hadith",
    "description": "Arranges selected Prophetic reports by topic."
   }
  ]
 },
 "nesefi": {
  "name": "Al-Nasafi",
  "fullname": "Abd Allah ibn Ahmad al-Nasafi",
  "region": "Transoxiana",
  "summary": "A Hanafi jurist who wrote compact texts for teaching.",
  "bio": [
   "Al-Nasafi belonged to the scholarly tradition of Central Asia. His textbooks cover law, its principles and Sunni theology.",
   "His commentary condenses longer linguistic discussions while giving particular attention to Hanafi legal conclusions and Maturidi theology."
  ],
  "importance": "His concise works became starting points for generations of commentaries and classroom discussions.",
  "works": [
   {
    "title": "Madarik al-Tanzil",
    "type": "Tafsir",
    "description": "A concise guide to readings, language and doctrine."
   },
   {
    "title": "Kanz al-Daqa’iq",
    "type": "Law",
    "description": "A handbook of Hanafi rulings."
   },
   {
    "title": "Manar al-Anwar",
    "type": "Legal theory",
    "description": "Sets out Hanafi methods of interpreting legal evidence."
   },
   {
    "title": "Al-‘Umda",
    "type": "Theology",
    "description": "A short exposition of Sunni belief."
   }
  ]
 },
 "ebussuud": {
  "name": "Ebussuud Efendi",
  "fullname": "Ebussuud Mehmed Efendi",
  "region": "Ottoman Empire",
  "summary": "An Ottoman chief mufti known for his work on rhetoric and law.",
  "bio": [
   "His father was an early teacher. After serving as a professor, judge and senior military judge, he became chief mufti under Suleiman and continued under Selim II.",
   "His commentary follows the links between verses and the effects of particular turns of phrase. His legal opinions show how Hanafi jurists addressed questions of Ottoman government and land use."
  ],
  "importance": "He helped sustain a tradition of close rhetorical analysis in Ottoman classrooms.",
  "works": [
   {
    "title": "Irshad al-‘Aql al-Salim",
    "type": "Tafsir",
    "description": "An Arabic commentary on meaning and expression."
   },
   {
    "title": "Collected fatwas",
    "type": "Law",
    "description": "Several compilers gathered his legal opinions independently."
   }
  ]
 },
 "suyuti": {
  "name": "Al-Suyuti",
  "fullname": "Jalal al-Din Abd al-Rahman ibn Abi Bakr al-Suyuti",
  "region": "Cairo",
  "summary": "A prolific scholar of hadith and the Qur’anic sciences.",
  "bio": [
   "Raised in Cairo, al-Suyuti studied with numerous teachers and wrote across many disciplines. He devoted his later years largely to writing.",
   "His works serve different needs. One gathers early reports, another explains how scholars study revelation, and a third completes a brief running commentary begun by al-Mahalli."
  ],
  "importance": "He preserved references to earlier works and organised a wide field of study for later readers.",
  "works": [
   {
    "title": "Al-Durr al-Manthur",
    "type": "Tafsir",
    "description": "Collects transmitted explanations with references to earlier sources."
   },
   {
    "title": "Al-Itqan",
    "type": "Qur’anic studies",
    "description": "Surveys disciplines used to study the Qur’an."
   },
   {
    "title": "Tafsir al-Jalalayn",
    "type": "Tafsir",
    "description": "Completes the commentary begun by al-Mahalli."
   },
   {
    "title": "Tadrib al-Rawi",
    "type": "Hadith",
    "description": "Explains the terminology and methods of hadith scholarship."
   }
  ]
 },
 "mahalli": {
  "name": "Al-Mahalli",
  "fullname": "Jalal al-Din Muhammad ibn Ahmad al-Mahalli",
  "region": "Cairo",
  "summary": "The first of the two authors of Tafsir al-Jalalayn.",
  "bio": [
   "Al-Mahalli taught Shafi‘i law and legal theory in Cairo. Students valued his ability to explain difficult texts in very few words.",
   "He commented on the latter part of the Qur’an and on al-Fatiha. After his death al-Suyuti completed the work in a similarly concise style."
  ],
  "importance": "The two authors shared the name Jalal al-Din, which explains the title al-Jalalayn, “the two Jalals”.",
  "works": [
   {
    "title": "Tafsir al-Jalalayn",
    "type": "Tafsir",
    "description": "Explains words and grammatical links in a brief running commentary."
   },
   {
    "title": "Sharh Jam‘ al-Jawami‘",
    "type": "Legal theory",
    "description": "A commentary on al-Subki’s compendium."
   },
   {
    "title": "Sharh al-Waraqat",
    "type": "Legal theory",
    "description": "An introduction to the language of legal reasoning."
   }
  ]
 },
 "ibn-atiyye": {
  "name": "Ibn Atiyya",
  "fullname": "Abd al-Haqq ibn Ghalib al-Andalusi",
  "region": "Granada and Almería",
  "summary": "An Andalusian judge with a critical eye for transmitted reports.",
  "bio": [
   "Ibn Atiyya grew up in a scholarly family in Granada and later served as a judge in Almería. His training brought together law, Arabic and hadith.",
   "He compares readings, tests reports and asks which explanation the wording of a verse will bear."
  ],
  "importance": "His commentary preserves the distinctive contribution of al-Andalus to Qur’anic scholarship.",
  "works": [
   {
    "title": "Al-Muharrar al-Wajiz",
    "type": "Tafsir",
    "description": "Weighs transmitted explanations against linguistic evidence."
   },
   {
    "title": "Al-Fihrist",
    "type": "Scholarly biography",
    "description": "Records teachers and the works he studied with them."
   }
  ]
 },
 "vahidi": {
  "name": "Al-Wahidi",
  "fullname": "Ali ibn Ahmad al-Naysaburi",
  "region": "Nishapur",
  "summary": "Known for collecting reports about the circumstances of revelation.",
  "bio": [
   "In Nishapur al-Wahidi studied Arabic literature and commentary with teachers including al-Tha‘labi.",
   "His three commentaries offer different levels of detail. In a separate work he gathers reports connecting particular revelations to events and questions."
  ],
  "importance": "His collection is a starting point for studying context. Each report still calls for an assessment of its transmission.",
  "works": [
   {
    "title": "Asbab al-Nuzul",
    "type": "Qur’anic studies",
    "description": "Reports about occasions of revelation."
   },
   {
    "title": "Al-Basit",
    "type": "Tafsir",
    "description": "His most extensive discussion of language and interpretation."
   },
   {
    "title": "Al-Wasit",
    "type": "Tafsir",
    "description": "An intermediate commentary."
   },
   {
    "title": "Al-Wajiz",
    "type": "Tafsir",
    "description": "A brief guide to the sense of each passage."
   }
  ]
 },
 "salebi": {
  "name": "Al-Tha‘labi",
  "fullname": "Ahmad ibn Muhammad al-Tha‘labi",
  "region": "Nishapur",
  "summary": "A collector of early commentary and stories of the prophets.",
  "bio": [
   "Al-Tha‘labi taught in Nishapur, where al-Wahidi was among his students. He gathered material from a wide circle of transmitters.",
   "His commentary brings together recitation, language and narrative. The stories include details from later traditions whose reliability varies."
  ],
  "importance": "His work preserves early material and shows why readers need to distinguish revelation from later storytelling.",
  "works": [
   {
    "title": "Al-Kashf wa’l-Bayan",
    "type": "Tafsir",
    "description": "Combines early reports with explanations of Qur’anic language."
   },
   {
    "title": "‘Ara’is al-Majalis",
    "type": "Narrative",
    "description": "Stories of the prophets drawn from several traditions."
   }
  ]
 },
 "maverdi": {
  "name": "Al-Mawardi",
  "fullname": "Ali ibn Muhammad al-Mawardi",
  "region": "Basra and Baghdad",
  "summary": "A Shafi‘i judge who wrote on interpretation, ethics and government.",
  "bio": [
   "Al-Mawardi trained in Basra and Baghdad. His judicial and diplomatic responsibilities gave him direct experience of Abbasid institutions.",
   "In his commentary he groups different answers to a question and identifies the authorities behind them."
  ],
  "importance": "His arrangement makes it possible to compare several early readings of a verse at a glance.",
  "works": [
   {
    "title": "Al-Nukat wa’l-‘Uyun",
    "type": "Tafsir",
    "description": "Groups interpretations by the questions they address."
   },
   {
    "title": "Al-Ahkam al-Sultaniyya",
    "type": "Government",
    "description": "Examines public offices and their duties."
   },
   {
    "title": "Al-Hawi al-Kabir",
    "type": "Law",
    "description": "An extensive work of Shafi‘i jurisprudence."
   },
   {
    "title": "Adab al-Dunya wa’l-Din",
    "type": "Ethics",
    "description": "Considers personal conduct and social obligations."
   }
  ]
 },
 "cessas": {
  "name": "Al-Jassas",
  "fullname": "Abu Bakr Ahmad ibn Ali al-Razi",
  "region": "Rayy and Baghdad",
  "summary": "A Hanafi jurist who examined how a verse supports a legal ruling.",
  "bio": [
   "Originally from Rayy, al-Jassas became a leading teacher in the Hanafi circles of Baghdad.",
   "He asks whether an instruction applies generally or to a particular case, then compares its wording with other verses and Prophetic reports."
  ],
  "importance": "His commentary puts the principles of Hanafi legal reasoning to work on individual passages.",
  "works": [
   {
    "title": "Ahkam al-Qur’an",
    "type": "Legal tafsir",
    "description": "Discusses the legal implications of Qur’anic passages."
   },
   {
    "title": "Al-Fusul fi’l-Usul",
    "type": "Legal theory",
    "description": "Explains how jurists evaluate evidence."
   },
   {
    "title": "Mukhtasar Ikhtilaf al-Fuqaha’",
    "type": "Comparative law",
    "description": "Abridges al-Tahawi’s account of juristic disagreement."
   }
  ]
 },
 "ibnul-arabi": {
  "name": "Abu Bakr ibn al-Arabi",
  "fullname": "Muhammad ibn Abd Allah al-Ma‘afiri",
  "region": "Al-Andalus and the Maghreb",
  "summary": "An Andalusian Maliki judge and commentator on hadith.",
  "bio": [
   "Ibn al-Arabi travelled east to study before returning to al-Andalus and serving as a judge in Seville.",
   "He organises legal verses around practical questions and compares the answers of different schools with the evidence each offers."
  ],
  "importance": "His writings connect Andalusian Maliki teaching with debates he encountered on his travels.",
  "works": [
   {
    "title": "Ahkam al-Qur’an",
    "type": "Legal tafsir",
    "description": "Examines legal questions raised by verses."
   },
   {
    "title": "‘Aridat al-Ahwadhi",
    "type": "Hadith",
    "description": "A commentary on al-Tirmidhi’s collection."
   },
   {
    "title": "Qanun al-Ta’wil",
    "type": "Interpretation",
    "description": "Explores methods of reading and explaining revelation."
   }
  ]
 },
 "ibn-asur": {
  "name": "Ibn Ashur",
  "fullname": "Muhammad al-Tahir ibn Ashur",
  "region": "Tunis",
  "summary": "A Tunisian commentator who explored the purposes of revelation.",
  "bio": [
   "Ibn Ashur studied and taught at the Zaytuna in Tunis. He held senior religious offices and worked to reform education.",
   "He often begins by asking what a surah sets out to achieve. He then traces how its vocabulary, structure and imagery serve that purpose."
  ],
  "importance": "His writing connects close reading with the wider objectives of Islamic law.",
  "works": [
   {
    "title": "Al-Tahrir wa’l-Tanwir",
    "type": "Tafsir",
    "description": "Studies the structure and rhetorical force of each surah."
   },
   {
    "title": "Maqasid al-Shari‘a al-Islamiyya",
    "type": "Law",
    "description": "Explores the purposes that legal rulings serve."
   },
   {
    "title": "Alaysa al-Subh bi-Qarib",
    "type": "Education",
    "description": "Discusses the history and reform of education."
   }
  ]
 },
 "resid-riza": {
  "name": "Rashid Rida",
  "fullname": "Muhammad Rashid Rida",
  "region": "Tripoli and Cairo",
  "summary": "The editor of al-Manar and a student of Muhammad Abduh.",
  "bio": [
   "Rida moved from the region of Tripoli to Cairo, where he published al-Manar and worked with Muhammad Abduh.",
   "He edited material from Abduh’s lessons and continued the commentary after his teacher’s death. Its discussions often address education and public life."
  ],
  "importance": "The journal brought debates about interpretation and reform to readers across national borders.",
  "works": [
   {
    "title": "Tafsir al-Manar",
    "type": "Tafsir",
    "description": "An unfinished commentary combining Abduh’s lessons and Rida’s own work."
   },
   {
    "title": "Al-Wahy al-Muhammadi",
    "type": "Theology",
    "description": "Discusses revelation and prophethood."
   },
   {
    "title": "Collected fatwas",
    "type": "Law",
    "description": "Answers to questions from readers of al-Manar."
   }
  ]
 },
 "seyyid-kutub": {
  "name": "Sayyid Qutb",
  "fullname": "Sayyid Qutb Ibrahim Husayn",
  "region": "Egypt",
  "summary": "A literary critic who explored how the Qur’an evokes scenes and emotions.",
  "bio": [
   "Qutb worked in education and literary criticism in Egypt. His later writing reflects his political involvement and years in prison.",
   "He reads the rhythm and imagery of a passage alongside its spiritual and social message. His commentary reflects the particular struggles of his time."
  ],
  "importance": "His literary approach helped popularise the study of imagery and the unity of a surah among modern readers.",
  "works": [
   {
    "title": "In the Shade of the Qur’an",
    "type": "Tafsir",
    "description": "Reflections on the Qur’an, faith and society."
   },
   {
    "title": "Artistic Imagery in the Qur’an",
    "type": "Literature",
    "description": "Studies how language brings a scene to life."
   },
   {
    "title": "Scenes of the Resurrection in the Qur’an",
    "type": "Literature",
    "description": "Examines images of judgement and the hereafter."
   }
  ]
 },
 "imam-ebu-hanife": {
  "name": "Abu Hanifa",
  "fullname": "Al-Nu‘man ibn Thabit",
  "region": "Kufa and Baghdad",
  "summary": "The jurist whose teaching circle gave rise to the Hanafi school.",
  "bio": [
   "Raised in Kufa, Abu Hanifa worked in trade and studied law with Hammad ibn Abi Sulayman. The city brought him into contact with competing legal traditions.",
   "He took over his teacher’s circle, inviting students to debate difficult cases. His refusal of public office brought pressure from the authorities. Accounts of his final days in Baghdad differ.",
   "Abu Yusuf, Muhammad al-Shaybani and Zufar developed and transmitted his teaching.",
   "His circle compared new cases with established rulings and tested whether an apparent analogy overlooked stronger evidence.",
   "Students recorded disagreements as well as shared conclusions. Their books became the basis of a growing Hanafi legal literature.",
   "Later writers also transmitted theological texts under his name. Their attribution needs to be considered separately for each work."
  ],
  "importance": "His teaching made the discussion of hypothetical cases a productive way to test legal principles.",
  "works": [
   {
    "title": "Al-Fiqh al-Akbar",
    "type": "Attributed theology",
    "description": "A statement of belief transmitted under his name."
   },
   {
    "title": "Al-‘Alim wa’l-Muta‘allim",
    "type": "Attributed theology",
    "description": "A dialogue between a teacher and a student on faith."
   },
   {
    "title": "Musnad collections",
    "type": "Hadith",
    "description": "Later scholars gathered reports transmitted through Abu Hanifa."
   }
  ]
 },
 "imam-malik": {
  "name": "Malik ibn Anas",
  "fullname": "Malik ibn Anas",
  "region": "Medina",
  "summary": "A scholar of hadith and law whose teaching shaped the Maliki school.",
  "bio": [
   "Malik grew up in Medina, where he learned from scholars who had inherited the teaching of the Companions and their successors.",
   "Students travelled to hear him teach. He spent most of his life in Medina and was known for taking time before answering legal questions.",
   "His teachers included Nafi‘ and Ibn Shihab al-Zuhri. Ibn al-Qasim and other students carried his learning to new centres.",
   "He gave particular weight to established practice in Medina when considering how the Prophet’s example had been handed down.",
   "Students in Egypt, North Africa and al-Andalus developed distinct lines of Maliki scholarship.",
   "The Muwatta survives in several student transmissions. Their differences help explain variations in the order and number of reports."
  ],
  "importance": "His teaching lets us see how transmitted reports and a community’s practice informed each other.",
  "works": [
   {
    "title": "Al-Muwatta",
    "type": "Hadith and law",
    "description": "Combines Prophetic reports, early opinions and Malik’s legal observations."
   },
   {
    "title": "Al-Mudawwana",
    "type": "School tradition",
    "description": "Sahnun compiled material transmitted chiefly through Ibn al-Qasim."
   }
  ]
 },
 "imam-safii": {
  "name": "Al-Shafi‘i",
  "fullname": "Muhammad ibn Idris al-Shafi‘i",
  "region": "Hijaz, Iraq and Egypt",
  "summary": "A jurist who asked how different forms of legal evidence fit together.",
  "bio": [
   "Born in Gaza and raised in Mecca, he studied Arabic poetry and language. He learned from Malik in Medina and Muhammad al-Shaybani in Iraq.",
   "He settled in Egypt after years in the Hijaz and Iraq. He spent his final years teaching and writing there.",
   "Al-Muzani, al-Buwayti and al-Rabi‘ transmitted his Egyptian teaching. Ahmad ibn Hanbal also studied with him.",
   "He examined the relationship between the Qur’an and Sunnah, the authority of reports, consensus and analogy. His criticism of personal preference centred on the need for evidence.",
   "His earlier Iraqi and later Egyptian opinions reflect his willingness to reconsider the evidence for a ruling.",
   "Students and later jurists compared these opinions and developed a school through handbooks and commentaries."
  ],
  "importance": "His work gave later jurists a shared language for explaining why they accepted a particular proof.",
  "works": [
   {
    "title": "Al-Risala",
    "type": "Legal theory",
    "description": "Examines revelation, language and the authority of the Sunnah."
   },
   {
    "title": "Al-Umm",
    "type": "Law",
    "description": "Legal discussions transmitted by his students."
   },
   {
    "title": "Ikhtilaf al-Hadith",
    "type": "Hadith",
    "description": "Considers how apparently conflicting reports can be reconciled."
   },
   {
    "title": "Ahkam al-Qur’an",
    "type": "Compilation",
    "description": "Al-Bayhaqi collected his discussions of Qur’anic rulings."
   }
  ]
 },
 "imam-ahmed": {
  "name": "Ahmad ibn Hanbal",
  "fullname": "Abu Abd Allah Ahmad ibn Muhammad ibn Hanbal",
  "region": "Baghdad",
  "summary": "A hadith scholar whose answers to students shaped the Hanbali school.",
  "bio": [
   "Raised in Baghdad, Ahmad travelled through Iraq, the Hijaz and Yemen to study hadith. His teachers included Hushaym and Abd al-Razzaq. He also learned from al-Shafi‘i.",
   "During the Mihna he was questioned and imprisoned for refusing to assent to the official doctrine that the Qur’an was created. He died in Baghdad.",
   "His sons Abd Allah and Salih and other students recorded his reports and answers.",
   "He gave priority to the Qur’an, Sunnah and opinions of the Companions. Later Hanbali scholars elaborated the school’s approach to analogy.",
   "Al-Khallal gathered early responses. Scholars such as al-Khiraqi then arranged legal questions into systematic handbooks.",
   "The Musnad groups reports by Companion. The reports vary in reliability, and the legal answers preserved by students have their own transmission histories."
  ],
  "importance": "His legacy illustrates how oral teaching and individual responses could grow into a school of law.",
  "works": [
   {
    "title": "Al-Musnad",
    "type": "Hadith",
    "description": "A collection organised by the Companions who transmitted the reports."
   },
   {
    "title": "Kitab al-Zuhd",
    "type": "Ethics",
    "description": "Reports about simplicity and devotion."
   },
   {
    "title": "Al-‘Ilal wa Ma‘rifat al-Rijal",
    "type": "Hadith criticism",
    "description": "Questions about transmitters and defects in reports."
   },
   {
    "title": "Masa’il collections",
    "type": "Law",
    "description": "Students’ records of the answers they received from Ahmad."
   }
  ]
 }
};
function localize(record){
 const profile=profiles[record.id];
 const titles=record.approaches.includes('imams')?['Early studies','Life and teaching','Teachers and students','Legal reasoning','The school takes shape','Transmission of his work']:['Life and learning','Approach to interpretation'];
 return {...record,...profile,life:record.life.split(' · ')[0].replace('ö.','d.')+' · '+profile.region,
 period:record.period.replace('Hicrî ','').replace('. yüzyıl','').split('–').map(n=>['','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th','13th','14th'][['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'].indexOf(n)]).join('–')+(record.period.includes('–')?' centuries AH':' century AH'),
 tags:record.approaches.map(k=>k==='imams'?schools[record.id]:filters[k]),biographySections:record.biographySections?profile.bio.map((text,i)=>({title:titles[i],text})):null,
 works:profile.works.map((w,i)=>({...w,id:record.works[i].id})),
 sources:record.sources?.map((s,i)=>({...s,label:'TDV Encyclopaedia of Islam (Turkish) · '+(i?schools[record.id]+' school':profile.name)}))};
}
window.SalatScholarsEN={filters,localize};
})();
