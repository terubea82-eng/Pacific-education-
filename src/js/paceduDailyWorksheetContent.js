/* PacEdu concrete daily worksheet content for Fiji-life practice.
 * Original pilot questions and worked examples; NOT a verified import of Ministry
 * achievement indicators. Keep the source-alignment status visible until each
 * item is mapped to the current official subject syllabus, outcome and week.
 */
(function (global) {
  "use strict";
  var packs = {
    "English": [
      {topic:"Who am I? — Class 1 Term 1 Week 1", passage:"Lani is in Class 1. She greets her teacher and says, “Good morning. My name is Lani.” She carries a book and a pencil. Lani listens when her classmates speak and takes turns sharing ideas.", questions:[
        ["Which class is Lani in?","Class 1",["Class 2","Form 3","ECE"],0,"The first sentence says Lani is in Class 1."],
        ["Which greeting does Lani use?","Good morning",["Good night","Goodbye forever","See you next year"],0,"The passage quotes her greeting."],
        ["Name one item Lani carries.","A book",["A cooking pot","A fishing net","A football goal"],0,"The passage names a book and a pencil."],
        ["Which action shows respectful listening?","Taking turns sharing ideas",["Speaking over everyone","Ignoring classmates","Hiding the class books"],0,"The final sentence describes listening and taking turns."]
      ]},
      {topic:"Sharing at the market", passage:"At the market, Saki bought 3 ripe bananas and 2 pawpaw slices. He put the fruit in a reusable bag. He shared one banana with his sister and kept the rest for the journey home.", questions:[
        ["Where did Saki buy the fruit?","At the market",["At the library","At the airport","At the clinic"],0,"The first words tell us where."],
        ["Name one fruit in the passage.","Banana",["Carrot","Breadfruit leaf","Potato"],0,"Banana is directly named."],
        ["Why might a reusable bag be useful?","It can be used again",["It makes fruit disappear","It is always disposable","It changes the weather"],0,"Reusable means it can be used again."],
        ["How many bananas did Saki buy?","3",["2","4","5"],0,"The passage says 3 bananas."]
      ]},
      {topic:"Keeping the school clean", passage:"Our class made a cleaning plan. One group picked up safe paper litter with gloves. Another group sorted clean paper for recycling. The teacher reminded everyone never to touch broken glass or unknown waste.", questions:[
        ["What did one group use to handle safe paper litter?","Gloves",["Bare feet","A cooking pot","A toy"],0,"The text says the group used gloves."],
        ["What did the second group sort?","Clean paper",["Broken glass","Food in a hot pot","Unknown chemicals"],0,"The passage says clean paper for recycling."],
        ["What should learners do about broken glass?","Do not touch it; tell an adult",["Pick it up with bare hands","Kick it away","Hide it in a bag"],0,"The safety instruction says never to touch it."],
        ["What is the main idea?","Work together safely to keep school clean",["Make more litter","Avoid all teamwork","Touch dangerous waste"],0,"All details support safe teamwork."]
      ]}
    ],
    "Mathematics": [
      {topic:"Sharing books equally", passage:"The library has 24 storybooks. A teacher shares them equally among 4 reading tables.", questions:[
        ["How many books does each table receive?","6",["4","5","8"],0,"24 ÷ 4 = 6."],
        ["Which number sentence matches the sharing?","24 ÷ 4 = 6",["24 + 4 = 6","24 − 4 = 6","4 × 5 = 24"],0,"Division represents equal sharing; 4 × 6 = 24 also checks it."],
        ["How can you check the answer?","4 × 6 = 24",["6 − 4 = 24","24 + 6 = 4","4 ÷ 24 = 6"],0,"Multiplication checks the equal groups."],
        ["If one more table is added and the 24 books are shared among 6 tables, how many per table?","4",["3","5","6"],0,"24 ÷ 6 = 4."]
      ]},
      {topic:"Market money", passage:"A basket of bananas costs $4. A family buys 3 baskets and pays with a $20 note.", questions:[
        ["What is the cost of 3 baskets?","$12",["$7","$8","$14"],0,"3 × $4 = $12."],
        ["How much change should the family receive?","$8",["$6","$12","$16"],0,"$20 − $12 = $8."],
        ["Which operation finds the total cost?","Multiplication",["Only subtraction","Division by zero","Letter matching"],0,"Equal-price baskets are repeated groups."],
        ["If one basket price rises to $5, what is the cost of 3 baskets?","$15",["$10","$12","$20"],0,"3 × $5 = $15."]
      ]},
      {topic:"Rainfall data", passage:"A class records rainfall over four days: Monday 2 mm, Tuesday 5 mm, Wednesday 3 mm and Thursday 6 mm.", questions:[
        ["Which day had the most rainfall?","Thursday",["Monday","Tuesday","Wednesday"],0,"6 mm is the largest value."],
        ["What was the total rainfall?","16 mm",["14 mm","15 mm","17 mm"],0,"2 + 5 + 3 + 6 = 16."],
        ["How much more rain fell on Thursday than Monday?","4 mm",["3 mm","5 mm","8 mm"],0,"6 − 2 = 4."],
        ["What was the mean rainfall per day?","4 mm",["3 mm","5 mm","6 mm"],0,"16 ÷ 4 = 4 mm."]
      ]}
    ],
    "Science": [
      {topic:"A fair plant investigation", passage:"Two similar bean plants are placed in different light conditions. Both receive 50 mL of water each day and are measured at the same time. Plant A receives sunlight; Plant B is kept in a dark cupboard.", questions:[
        ["What factor is deliberately changed?","Light condition",["Water amount","Time of measurement","Plant type"],0,"Light is the stated difference."],
        ["What is kept the same?","Daily water amount",["Light condition","Location of both plants","The result"],0,"Both receive 50 mL daily."],
        ["Why measure at the same time?","To make the comparison fairer",["To guarantee the expected result","To stop all growth","To change the plant type"],0,"Consistent measuring conditions improve comparison."],
        ["What should the learner do before making a conclusion?","Record and compare observations",["Guess without evidence","Change every condition","Ignore the measurements"],0,"A conclusion should be based on recorded evidence."]
      ]},
      {topic:"Safe water", passage:"A family collects rainwater for washing. For drinking, they follow local public-health advice about safe water treatment and clean storage. They keep drinking-water containers covered and use a clean cup.", questions:[
        ["Why keep the container covered?","To reduce contamination",["To heat it with sunlight","To add dirt","To change its colour"],0,"A cover helps keep contaminants out."],
        ["What should guide water treatment?","Current local public-health advice",["A random online comment","A guess","A label on an unrelated bottle"],0,"Safe treatment depends on reliable local guidance."],
        ["Which practice supports safer storage?","Use a clean cup",["Dip dirty hands into the water","Leave it open near waste","Share an unclean cup"],0,"A clean cup reduces contamination."],
        ["What is the evidence in this passage?","The stated storage and handling practices",["An untested prediction","A made-up measurement","A personal password"],0,"The passage describes practices, not experimental results."]
      ]},
      {topic:"Weather observations", passage:"For three days, a learner records the weather at the same time: Monday is sunny, Tuesday is cloudy, and Wednesday has light rain. The learner writes the observation rather than guessing tomorrow's weather.", questions:[
        ["Which day had light rain?","Wednesday",["Monday","Tuesday","Thursday"],0,"Wednesday is named in the passage."],
        ["Why record observations at the same time?","To compare days consistently",["To make every day sunny","To prove a guess","To stop the weather changing"],0,"Consistent timing helps comparison."],
        ["Is 'tomorrow will definitely be sunny' proven by these three observations?","No",["Yes, always","Only if it is Monday","The passage says it is certain"],0,"Three past observations do not prove that claim."],
        ["What is the learner collecting?","Weather observations",["A list of passwords","A shopping bill","A story character list"],0,"The records describe weather."]
      ]}
    ],
    "Social Studies": [
      {topic:"Caring for a shared place", passage:"After a community sports day, volunteers place rubbish in the correct bins and report a broken bottle near the field to an adult. The group discusses how to keep the field safe for children and visitors.", questions:[
        ["What should happen to the broken bottle?","Keep away and report it to an adult",["Pick it up with bare hands","Kick it toward children","Hide it under leaves"],0,"Broken glass can injure people."],
        ["Why are bins useful?","They help manage waste correctly",["They make all waste safe to touch","They replace every rule","They stop people needing water"],0,"Correct disposal supports a cleaner shared place."],
        ["Who benefits from a safe field?","Children and visitors",["Only one person","Nobody","Only the rubbish"],0,"The passage says the field is for children and visitors."],
        ["Suggest one fair way to decide on a clean-up plan.","Listen to community members and agree on safe tasks",["Let one person ignore everyone","Ask children to touch glass","Hide safety concerns"],0,"Shared decisions should include listening and safety."]
      ]},
      {topic:"Community services", passage:"A health centre provides health services. A school supports learning. A municipal market gives sellers a place to sell goods. People can help these services by following rules, keeping spaces clean, and treating others respectfully.", questions:[
        ["Which place supports learning?","School",["Market only","Bus stop only","Sports field only"],0,"The passage directly says the school supports learning."],
        ["What is one role of a municipal market?","A place for sellers to sell goods",["A place for private passwords","A place to store broken glass","A replacement for a health centre"],0,"This is the role described."],
        ["Name one way people can support shared services.","Keep spaces clean",["Damage facilities","Ignore all rules","Block access"],0,"Keeping spaces clean is named in the passage."],
        ["Why are services important to a community?","They help meet community needs",["They remove every responsibility","They serve no purpose","They replace all families"],0,"Services support needs such as health, learning and trade."]
      ]},
      {topic:"A local environmental problem", passage:"After heavy rain, leaves block a drain near a footpath. Water begins to collect. Residents keep away from unsafe water and report the blockage to the responsible local service rather than entering the drain.", questions:[
        ["What caused water to collect in the example?","Leaves blocked the drain",["The footpath was painted","People read a book","A market opened"],0,"The first sentence identifies the blockage."],
        ["What is a safer action?","Report the blockage to the responsible service",["Enter the drain","Touch unknown water","Remove heavy debris alone"],0,"The passage recommends reporting it."],
        ["Who may be affected?","People using the footpath",["Only people in another country","Nobody by definition","Only the leaves"],0,"Water collecting near the footpath can affect users."],
        ["What evidence would help review the response?","Record whether the drain is cleared and water recedes",["A rumour with no observation","An unrelated photo","A guess before action"],0,"Follow-up observations help judge whether the action worked."]
      ]}
    ],
    "Healthy Living": [
      {topic:"Handwashing routine", passage:"Before preparing food, Litia wets her hands, uses soap, rubs all hand surfaces, rinses with safe water, and dries them with a clean method.", questions:[
        ["What does Litia use after wetting her hands?","Soap",["Paint","Soil","Cooking oil"],0,"The passage lists soap next."],
        ["Why rub all hand surfaces?","To clean hands thoroughly",["To make hands sticky","To replace rinsing","To avoid soap"],0,"The routine aims to clean all surfaces."],
        ["What should be used for rinsing?","Safe water",["Unknown liquid","Dirty puddle water","A chemical not meant for skin"],0,"The passage says safe water."],
        ["Put the main steps in order.","Wet, soap and rub, rinse, dry",["Dry, then wet, then stop","Rinse, add dirt, dry","Use paint, then eat"],0,"This follows the routine in the text."]
      ]},
      {topic:"Choosing a balanced snack", passage:"At break, a learner chooses a banana, water, and a small portion of another available food. Healthy choices depend on individual needs, access, culture, and reliable health advice; no single food provides everything.", questions:[
        ["What drink did the learner choose?","Water",["Energy drink by default","Cleaning liquid","Unknown liquid"],0,"Water is directly named."],
        ["Does one food provide every nutrient a person needs?","No",["Yes, always","Only a banana does","The passage says all foods are identical"],0,"The passage says no single food provides everything."],
        ["What can influence food choices?","Needs, access and culture",["Only the colour of a plate","Nothing ever","An unrelated password"],0,"These factors are stated in the passage."],
        ["Where should health advice come from?","A reliable health source",["An unverified rumour","A stranger's promise","A guess"],0,"Reliable advice is explicitly recommended."]
      ]}
    ],
    "Physical Education": [
      {topic:"Safe teamwork", passage:"Before a relay game, the class checks the playing area, warms up, listens to the rules and agrees on safe boundaries. If someone is hurt, play stops and the teacher is told.", questions:[
        ["What should happen before the game?","Check the area and warm up",["Run without checking","Ignore the rules","Push other players"],0,"The passage lists these preparations."],
        ["What should the class do if someone is hurt?","Stop play and tell the teacher",["Continue regardless","Hide the injury","Blame the person"],0,"The final sentence gives the safe response."],
        ["Which action shows teamwork?","Follow agreed rules and take turns",["Change rules secretly","Block teammates","Ignore boundaries"],0,"Shared rules and turns support teamwork."],
        ["Why check the playing area?","To notice hazards before activity",["To guarantee no one ever falls","To avoid all exercise","To choose a winner"],0,"Checking can help identify hazards."]
      ]}
    ],
    "Arts and Crafts": [
      {topic:"Designing a useful pencil holder", passage:"A learner plans a pencil holder using a clean, safe reused container. The learner checks that there are no sharp edges, decorates it, and tests whether it stands upright with pencils inside.", questions:[
        ["What should happen before decorating?","Check that the container is safe",["Touch sharp edges","Use an unknown chemical","Ignore damage"],0,"Safety comes before use."],
        ["Why test it with pencils inside?","To see whether it works for its purpose",["To change the weather","To count classmates","To avoid planning"],0,"Testing checks function."],
        ["What could improve an unstable holder?","Make the base steadier",["Remove the base","Add sharp edges","Ignore the problem"],0,"A steadier base can improve stability."],
        ["What is one design criterion?","It holds pencils safely and stands upright",["It must be dangerous","It cannot be tested","It must waste all materials"],0,"The passage gives these success criteria."]
      ]}
    ],
    "Music": [
      {topic:"Repeating rhythm", passage:"A class practises the pattern clap, clap, tap; clap, clap, tap. Learners keep a steady beat and take turns leading. Anyone who cannot clap may tap, move, use an instrument, or show the beat another way.", questions:[
        ["Which sound comes third in the pattern?","Tap",["Clap","Sing a paragraph","Silence always"],0,"The pattern is clap, clap, tap."],
        ["What is repeated?","Clap, clap, tap",["Tap, tap, clap","Only silence","A written sentence"],0,"The same three-part pattern repeats."],
        ["What should learners do when leading?","Take turns",["Stop others from joining","Ignore the beat","Change the pattern secretly"],0,"The passage says learners take turns."],
        ["Name one accessible way to show the beat besides clapping.","Tap or move with the beat",["No response is allowed","Only write an essay","Leave the activity"],0,"The passage offers tapping and movement."]
      ]}
    ],
    "Digital Literacy": [
      {topic:"Checking a scholarship message", passage:"A message says a student has won a scholarship but must pay an unknown person immediately. It gives no official provider link. The student does not send money or identity documents and checks the scholarship on the official provider website with a trusted adult.", questions:[
        ["What is a warning sign?","A demand to pay an unknown person immediately",["A link to an official provider page","A published eligibility guide","A public school calendar"],0,"The demand and unknown recipient are warning signs."],
        ["What should the student do first?","Check the official provider website",["Send money quickly","Post identity documents publicly","Share a password"],0,"The passage says to verify with the provider."],
        ["Should the student send identity documents to the unknown person?","No",["Yes, without checking","Only send a password too","The passage says it is required"],0,"The passage says not to send them."],
        ["Why verify the source?","To check whether the offer is genuine",["To make every offer genuine","To avoid reading terms","To guarantee a scholarship"],0,"Verification helps check authenticity but does not guarantee funding."]
      ]}
    ],
    "iTaukei Language": [
      {topic:"Teacher-verified iTaukei vocabulary", passage:"Teacher: insert a short iTaukei-language text checked against a current, trusted local language resource or qualified speaker. Read it aloud, then let learners use the verified word list to answer.", questions:[
        ["Which source should confirm the target words?","A trusted local language resource or qualified speaker",["An unverified machine guess","An unrelated social post","A random word list"],0,"Language examples must be verified for accuracy."],
        ["What should learners do with the verified text?","Listen/read and answer using its words",["Invent translations","Ignore the text","Copy a password"],0,"The task is based on the verified text."],
        ["What if the teacher is unsure about a word?","Check it before teaching or marking",["Pretend it is correct","Penalise every learner","Publish the guess as official"],0,"Accuracy must be checked."],
        ["What should the answer key contain?","Teacher-verified meaning and acceptable responses",["Unverified translations","Private student details","No criteria"],0,"The answer key must be checked."]
      ]}
    ],
    "Hindi": [
      {topic:"Teacher-verified Hindi vocabulary", passage:"Teacher: insert a short Hindi text and vocabulary list checked against a trusted Hindi resource or qualified speaker. Read or listen to the text and answer using the verified words.", questions:[
        ["Who should verify the Hindi words?","A trusted Hindi resource or qualified speaker",["An unverified machine guess","An unrelated message","A random list"],0,"The language content needs reliable verification."],
        ["What should the worksheet use?","The verified text and word list",["Invented translations","Unrelated vocabulary","Private information"],0,"Questions should be based on checked material."],
        ["What if a translation is uncertain?","Verify it before teaching or marking",["Guess and call it official","Hide the uncertainty","Mark all answers wrong"],0,"Verification prevents teaching incorrect language."],
        ["What belongs in the teacher key?","Verified meaning and acceptable alternatives",["Unverified guesses","Learner passwords","No marking guidance"],0,"The key needs verified answers."]
      ]}
    ]
  };
  /* Four distinct PacEdu practice banks. These are original draft activities,
     not imported Ministry syllabus outcomes; teachers must map and review them. */
  Object.assign(packs, {
    "Phonics": [
      {topic:"Hear and identify initial sounds",passage:"A learner says sun, sock and sand slowly. The words begin with the same sound. The learner listens first, then says the sound and matches it to the letter s.",questions:[
        ["Which sound begins sun, sock and sand?","/s/",["/m/","/t/","/p/"],0,"All three words begin with the /s/ sound."],
        ["Which word begins with /m/?","map",["sun","sock","sand"],0,"Map begins with /m/."],
        ["What should a learner do before choosing a sound?","Listen to the beginning of the word",["Guess from the last letter","Count the pictures only","Skip the word"],0,"Listening to the first sound supports accurate identification."],
        ["Which letter commonly represents /s/ in these words?","s",["m","t","p"],0,"The words shown use s for the initial /s/ sound."]
      ]},
      {topic:"Blend sounds to read a word",passage:"A teacher models the sounds /c/ /a/ /t/. The learner says each sound, then blends them smoothly to read cat. The learner repeats the process with map and sun.",questions:[
        ["Which word is made by blending /c/ /a/ /t/?","cat",["cap","can","cut"],0,"The three sounds blend to make cat."],
        ["What does blending mean?","Joining sounds to read a word",["Removing every vowel","Naming only the last letter","Counting syllables without saying sounds"],0,"Blending joins phonemes in sequence."],
        ["Which word can be blended from /m/ /a/ /p/?","map",["mat","man","mop"],0,"The final sound /p/ makes map."],
        ["What is a useful first step when a word is unfamiliar?","Say the grapheme sounds in order",["Guess without looking","Ignore the letters","Change the word"],0,"Sounding through the graphemes supports decoding."]
      ]},
      {topic:"Segment sounds for spelling",passage:"To spell fish, a learner listens for /f/ /i/ /sh/. The learner says the sounds in order and chooses the letters that represent them. The teacher reminds the learner that sh represents one sound.",questions:[
        ["How many sounds are heard in fish?","Three",["Two","Four","Five"],0,"Fish has /f/, /i/ and /sh/."],
        ["Which letters represent the final sound in fish?","sh",["s","h","ch"],0,"The digraph sh represents the final sound."],
        ["What is segmenting?","Breaking a spoken word into its sounds",["Joining two sentences","Counting only written letters","Changing the meaning"],0,"Segmenting identifies the phonemes in a word."],
        ["Which word also begins with /f/?","fan",["ship","map","sun"],0,"Fan begins with /f/."]
      ]}
    ],
    "Agriculture": [
      {topic:"Needs of a healthy garden plant",passage:"A school garden grows bean plants. Learners loosen the soil, water carefully, check for sunlight and observe new leaves. They do not pull up a plant to measure its growth.",questions:[
        ["Which item is needed by a growing bean plant?","Water",["Plastic toys","Paint","A metal spoon"],0,"Water is one of the basic needs of a plant."],
        ["Why should learners observe new leaves?","To record evidence of plant growth",["To stop the plant growing","To change the soil colour","To count classroom chairs"],0,"New leaves can be recorded as evidence of growth."],
        ["Which action is safer for checking growth?","Observe and measure without damaging the plant",["Pull the plant out each day","Break the stem","Remove all leaves"],0,"Non-destructive observation protects the plant."],
        ["What is a useful garden record?","Date and plant observations",["A guess with no date","An unrelated shopping list","A private password"],0,"Dated observations help compare growth over time."]
      ]},
      {topic:"Preparing soil safely",passage:"Before planting, a class checks the garden area with the teacher. Learners remove safe plant debris using suitable tools and adult guidance. They do not handle unknown chemicals, sharp waste or animal droppings.",questions:[
        ["Who should guide the class before garden work?","The teacher",["A younger child alone","An unknown visitor","Nobody"],0,"The passage says the class checks the area with the teacher."],
        ["What should learners do with unknown chemicals?","Do not touch them; tell the teacher",["Smell them closely","Mix them together","Pour them on plants"],0,"Unknown chemicals may be hazardous."],
        ["Why prepare soil before planting?","To make a suitable place for seeds or seedlings",["To hide tools","To make the area unsafe","To prevent all water entering"],0,"Soil preparation supports planting."],
        ["Which tool practice is appropriate?","Use suitable tools with instruction and care",["Wave tools near others","Leave sharp tools on a path","Use a damaged tool"],0,"Safe tool use requires guidance and care."]
      ]},
      {topic:"Harvesting and handling produce",passage:"A class harvests mature vegetables with adult guidance. Learners wash produce using safe water, remove damaged items and keep food away from soil and dirty surfaces.",questions:[
        ["When should produce be harvested?","When it is mature and ready",["Before it has grown","Whenever the soil is wet","Only after it has spoiled"],0,"The passage says mature vegetables are harvested."],
        ["What should be used to wash produce?","Safe water",["Unknown liquid","Dirty drain water","Paint"],0,"Safe water is stated in the passage."],
        ["Why keep food away from dirty surfaces?","To reduce contamination",["To change its shape","To make it grow again","To avoid washing"],0,"Clean handling helps reduce contamination."],
        ["Who should guide harvesting with tools?","An adult or teacher",["A learner without instruction","A person who is not present","Nobody"],0,"The passage specifies adult guidance."]
      ]}
    ],
    "Home Economics": [
      {topic:"Food hygiene before preparation",passage:"Before preparing a snack, Mere washes her hands with soap and safe water. She cleans the work surface, uses clean utensils and keeps raw and ready-to-eat foods separate.",questions:[
        ["What should Mere do before preparing food?","Wash her hands with soap and safe water",["Touch her face then handle food","Use dirty utensils","Skip cleaning"],0,"Handwashing is the first hygiene step described."],
        ["Why use clean utensils?","To reduce the risk of contamination",["To change the food colour","To make food cook instantly","To avoid washing hands"],0,"Clean utensils help prevent contamination."],
        ["What should be kept separate?","Raw and ready-to-eat foods",["Clean plates and clean cups","Different clean spoons","Food and a shopping list"],0,"Separation reduces cross-contamination risk."],
        ["Which is a clean preparation surface?","A washed and sanitised work surface",["A rubbish bin lid","A dirty floor","A surface with unknown chemicals"],0,"Food should be prepared on a properly cleaned surface."]
      ]},
      {topic:"Planning a balanced, affordable snack",passage:"A family plans a snack using foods that are available, affordable and suitable for their needs and culture. They include fruit when available and provide safe drinking water. They check reliable health advice for individual needs.",questions:[
        ["What should guide a family's snack plan?","Needs, affordability, availability and culture",["Only food colour","An online rumour","A fixed menu for every person"],0,"The passage names these factors."],
        ["Which drink is provided?","Safe drinking water",["Cleaning liquid","Unknown liquid","Paint"],0,"Safe drinking water is directly stated."],
        ["Why check reliable health advice?","Needs can differ between people",["Every person has identical needs","Advice is never useful","To avoid planning"],0,"The passage notes individual needs."],
        ["Which is a sensible planning action?","Compare available foods and costs",["Buy without checking the budget","Ignore household needs","Waste ingredients"],0,"Comparing choices supports affordable planning."]
      ]},
      {topic:"Safe use of household equipment",passage:"A learner uses a kitchen tool only after the teacher explains its purpose and safe handling. Hot surfaces and sharp tools are handled by an adult or under close supervision. Equipment is cleaned and stored safely after use.",questions:[
        ["What should happen before using a kitchen tool?","Receive instructions about its purpose and safe handling",["Use it without looking","Share it while running","Test it on another person"],0,"Instruction comes before use."],
        ["Who should handle hot surfaces or sharp tools?","An adult or learner under close supervision",["A learner alone without training","A person who cannot see the tool","Nobody should follow safety rules"],0,"The passage requires adult handling or close supervision."],
        ["What should happen after use?","Clean and store equipment safely",["Leave it on the floor","Hide it in food","Leave it switched on"],0,"The passage says equipment is cleaned and stored safely."],
        ["What is the main purpose of safety rules?","Prevent injury and use equipment responsibly",["Make tasks confusing","Encourage careless handling","Replace teacher guidance"],0,"Safety rules reduce risk."]
      ]}
    ],
    "Computer Studies": [
      {topic:"Parts of a computer system",passage:"A computer system can include input devices, a processor, storage and output devices. A keyboard enters text, a processor carries out instructions, storage keeps data, and a screen displays information.",questions:[
        ["Which device is used to enter text?","Keyboard",["Screen","Speaker","Projector"],0,"A keyboard is an input device."],
        ["What does storage do?","Keeps data",["Displays pictures only","Prints paper","Moves a cursor"],0,"Storage keeps data for later use."],
        ["Which part displays information?","Screen",["Keyboard","Mouse pad","Microphone"],0,"A screen is an output device."],
        ["What does a processor do?","Carries out instructions",["Washes the computer","Prints every file","Supplies drinking water"],0,"The processor executes instructions."]
      ]},
      {topic:"Files, folders and saving work",passage:"A learner creates a document, gives it a clear file name and saves it in the correct class folder. The learner checks that the saved file can be opened before closing the program.",questions:[
        ["Why give a file a clear name?","To make it easier to identify later",["To delete it automatically","To share a password","To change the screen size"],0,"A clear name helps locate the file."],
        ["Where should class work be saved?","In the correct class folder",["In a random unknown folder","Only in the recycle bin","Inside an unrelated picture"],0,"The passage says to use the correct class folder."],
        ["What should the learner do before closing the program?","Check that the file was saved and can be opened",["Switch off without saving","Delete the folder","Rename someone else's work"],0,"Checking helps confirm the work is saved."],
        ["Which is a suitable file name?","Class5_Science_Weather",["Untitled??","password123","newnewfinalmaybe"],0,"A descriptive name identifies class, subject and topic."]
      ]},
      {topic:"Digital safety and privacy",passage:"A learner keeps passwords private, asks a trusted teacher before opening an unfamiliar link and does not share personal details with strangers. If a message feels unsafe, the learner stops and tells a trusted adult.",questions:[
        ["Who should know a learner's password?","The learner and authorised trusted support where necessary",["Everyone in the class","Unknown online users","People sending suspicious messages"],0,"Passwords should be kept private and protected."],
        ["What should happen before opening an unfamiliar link?","Ask a trusted teacher or adult",["Click immediately","Send it to everyone","Enter personal details"],0,"The passage recommends checking first."],
        ["What should a learner do with an unsafe message?","Stop and tell a trusted adult",["Reply with private information","Forward it to strangers","Ignore all safety concerns"],0,"The passage gives this safe response."],
        ["Which information should not be shared with strangers?","Personal details",["A public classroom topic","A general subject name","A fictional character"],0,"Personal details should be protected."]
      ]}
    ]
  });
  var dailyBankSubjects = ["English","Mathematics","Science","Social Studies","Healthy Living","Physical Education","Arts and Crafts","Music","Digital Literacy","iTaukei Language","Hindi"];
  var levels = ["ECE"];
  for (var c=1;c<=8;c+=1) levels.push("Class "+c);
  for (var f=3;f<=7;f+=1) levels.push("Form "+f);
  function stage(level) {
    if(level==="ECE") return "early";
    var m=String(level).match(/[0-9]+/), n=m?Number(m[0]):1;
    if(/^Form/.test(level)) return n<=4?"junior":"senior";
    return n<=2?"foundation":n<=5?"middle":"upper";
  }
  function makeClass3MathDay2(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["What is the value of the 7 in 472?","70",["7","700","72"],0,"The 7 is in the tens place, so its value is 70."],
      ["Which number shows 3 hundreds, 0 tens and 5 ones?","305",["350","35","503"],0,"Three hundreds and five ones make 305."],
      ["Write 506 in expanded form.","500 + 0 + 6",["50 + 6","500 + 60","5 + 6"],0,"The digits represent 5 hundreds, 0 tens and 6 ones."],
      ["Which number is greater?","608",["680","Both are equal","Neither can be compared"],0,"608 is greater than 580 because 6 hundreds is more than 5 hundreds."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use place-value cards or bundles. Teacher models the hundreds, tens and ones for Question 1; complete the remaining questions with objects or pictures.","Say, point, sign, select or write each answer. A helper may read the question aloud."],
      developing:["BRONZE: complete the four questions independently first. Use a place-value chart if needed.","Write one number in hundreds, tens and ones and check it."],
      expected:["SILVER: complete all questions independently and show place-value working.","Explain why a zero in the tens place matters in 305 or 506."],
      extension:["GOLD: complete all questions and justify each answer using place value.","Create a three-digit number riddle with a zero in one place; give the answer and explain why it is unique."]
    };
    return {
      title:"Day 2 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:2,topic:"Place value: hundreds, tens and ones",
      readingText:"Place value tells the value of each digit. In 472, 4 means 400, 7 means 70 and 2 means 2. A zero holds a place: 305 has 3 hundreds, 0 tens and 5 ones.",
      instructions:"Original PacEdu place-value practice. Verify that this content matches the current class teaching sequence before use.",
      tasks:tasks[band].concat(["Use the teacher marking guide after completion; check place-value reasoning, not only the selected option."]),questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?3:band==="developing"?4:6,
      teacherCheck:"Mark the actual response. Note independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not fixed learner labels. Reassess using fresh evidence.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; teacher must confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay3(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["Which number is greater: 326 or 362?","362",["326","They are equal","Cannot tell"],0,"Compare hundreds first; when hundreds match, compare tens."],
      ["Put these in order from smallest to largest: 408, 480, 804.","408, 480, 804",["408, 804, 480","480, 408, 804","804, 480, 408"],0,"408 is less than 480, and both are less than 804."],
      ["Choose the correct sign: 590 ___ 509.",">",["<","=","+"],0,"590 has 9 tens; 509 has 0 tens."],
      ["Which number is between 671 and 679?","675",["681","670","689"],0,"675 is greater than 671 and less than 679."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use number cards. Teacher models comparing the hundreds first, then tens, then ones. Point to or say the greater number.","Arrange 3 number cards from smallest to largest with support."],
      developing:["BRONZE: answer all four comparison questions. Use a place-value chart if helpful.","Write one sentence explaining how you compared two numbers."],
      expected:["SILVER: complete all questions independently. Show the place-value decision for each comparison.","Create two three-digit numbers with the same hundreds digit and compare them."],
      extension:["GOLD: complete all questions and justify the ordering using place value.","Create a set of four three-digit numbers including one zero; order them and explain a reliable comparison method."]
    };
    return {
      title:"Day 3 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:3,topic:"Compare and order three-digit numbers",
      readingText:"To compare three-digit numbers, compare the hundreds digits first. If they are equal, compare the tens digits. If those are equal too, compare the ones digits. The symbol > means greater than, < means less than, and = means equal.",
      instructions:"Original PacEdu number-comparison practice. Verify that this content matches the current class teaching sequence before use.",
      tasks:tasks[band].concat(["Use the teacher marking guide after completion; check reasoning as well as the selected answer."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?3:band==="developing"?4:6,
      teacherCheck:"Mark the actual response. Note independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not fixed learner labels. Reassess using fresh evidence.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. Source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; teacher must confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay4(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["112 + 235 = ?","347",["337","357","347"],0,"112 + 200 + 30 + 5 = 347."],
      ["321 + 146 = ?","467",["457","477","467"],0,"321 + 100 + 40 + 6 = 467."],
      ["204 + 135 = ?","339",["329","349","339"],0,"204 + 100 + 30 + 5 = 339."],
      ["Which total is correct for 431 + 128?","559",["549","569","559"],0,"431 + 100 + 20 + 8 = 559."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use hundreds, tens and ones blocks or drawings. Teacher models Question 1; combine each place separately.","Point, say, sign, dictate or write the total. Show the hundreds, tens and ones."],
      developing:["BRONZE: solve all four additions using a place-value chart if helpful.","Explain how you added the tens and ones without regrouping."],
      expected:["SILVER: solve independently and show place-value working for each sum.","Create a 3-digit addition story with no regrouping and solve it."],
      extension:["GOLD: solve and justify each total using place value.","Create a real-life addition problem with a total above 700 and below 900; solve and verify by reversing the addends."]
    };
    return {
      title:"Day 4 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:4,topic:"Add three-digit numbers without regrouping",
      readingText:"Add hundreds to hundreds, tens to tens, and ones to ones. For example, 243 + 125 = 200 + 100 + 40 + 20 + 3 + 5 = 368. No column needs regrouping.",
      instructions:"Original PacEdu practice draft. Confirm this skill is in the approved Class 3 sequence before use. Learners may use place-value blocks, drawings, speech, sign, pointing, AAC or writing.",
      tasks:tasks[band].concat(["Teacher marking guide: 1 mark per core question (4 marks). Check place-value reasoning; accept accessible response modes."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?3:band==="developing"?4:6,
      teacherCheck:"Mark the actual response. Record independent / with support / not yet demonstrated / not observed. Keep the answer key in teacher view.",
      differentiationNote:"Copper/Bronze/Silver/Gold pathways are flexible supports and challenge levels, not permanent learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay5(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["146 + 125 = ?","271",["261","281","271"],0,"146 + 100 + 20 + 5 = 271."],
      ["238 + 146 = ?","384",["374","394","384"],0,"8 + 6 = 14 ones; regroup 10 ones as 1 ten. Total 384."],
      ["257 + 168 = ?","425",["415","435","425"],0,"7 + 6 = 13 ones and 5 + 6 + 1 = 12 tens; total 425."],
      ["468 + 275 = ?","743",["733","753","743"],0,"8 + 5 = 13 ones; 6 + 7 + 1 = 14 tens; total 743."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use base-ten blocks or drawings. Teacher models Question 1; exchange 10 ones for 1 ten when needed.","Show, point to, say, sign, dictate or write the regrouping step."],
      developing:["BRONZE: solve each addition with a place-value chart if helpful.","Explain one exchange from ones to tens or tens to hundreds."],
      expected:["SILVER: complete independently and show all regrouping steps.","Create a 3-digit addition story requiring regrouping and solve it."],
      extension:["GOLD: solve and justify the exchanges; check by reversing addends.","Create a story requiring regrouping in two columns, solve and verify."]
    };
    return {
      title:"Day 5 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:5,topic:"Add three-digit numbers with regrouping",
      readingText:"When a place-value column totals 10 or more, regroup. Ten ones make one ten; ten tens make one hundred. The total value stays the same.",
      instructions:"Original PacEdu practice draft. Confirm this skill is in the approved Class 3 sequence before use. Accept accessible response methods and concrete materials.",
      tasks:tasks[band].concat(["Teacher marking guide: 1 mark per core question (4 marks). Check correct regrouping and total."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?3:band==="developing"?4:6,
      teacherCheck:"Mark the actual response. Record independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not permanent learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay6(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["486 − 123 = ?","363",["353","373","363"],0,"4 hundreds − 1 hundred = 3 hundreds; 8 tens − 2 tens = 6 tens; 6 ones − 3 ones = 3 ones."],
      ["759 − 246 = ?","513",["503","523","513"],0,"7 − 2 hundreds = 5; 5 − 4 tens = 1; 9 − 6 ones = 3; total 513."],
      ["638 − 215 = ?","423",["413","433","423"],0,"6 − 2 hundreds = 4; 3 − 1 tens = 2; 8 − 5 ones = 3."],
      ["975 − 432 = ?","543",["533","553","543"],0,"9 − 4 hundreds = 5; 7 − 3 tens = 4; 5 − 2 ones = 3."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use base-ten blocks or draw hundreds, tens and ones. Teacher models Question 1; subtract matching columns.","Show, point to, say, sign, dictate or write the place-value steps."],
      developing:["BRONZE: use a place-value chart if helpful; solve each subtraction.","Explain one column and check one answer with addition."],
      expected:["SILVER: solve independently and show hundreds, tens and ones.","Create a three-digit subtraction story with no regrouping and solve it."],
      extension:["GOLD: solve independently and justify why regrouping is not needed.","Create a subtraction story, solve it, and verify by addition."]
    };
    return {
      title:"Day 6 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:6,topic:"Subtract three-digit numbers without regrouping",
      readingText:"Subtract digits in matching place-value columns. When each top digit is at least as large as the digit below it, subtraction can be completed without regrouping.",
      instructions:"Original PacEdu practice draft. Confirm this skill is in the approved Class 3 sequence before use. Accept accessible response methods and concrete materials.",
      tasks:tasks[band].concat(["Teacher marking guide: 1 mark per core question (4 marks). Check correct place-value subtraction."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?3:band==="developing"?4:6,
      teacherCheck:"Mark the actual response. Record independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not permanent learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay7(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["3 groups of 4 make how many?","12",["10","11","13"],0,"4 + 4 + 4 = 12."],
      ["5 groups of 3 make how many?","15",["12","14","18"],0,"3 + 3 + 3 + 3 + 3 = 15."],
      ["4 × 6 = ?","24",["20","22","26"],0,"4 groups of 6 equal 24."],
      ["7 groups of 2 make how many?","14",["12","16","18"],0,"2 + 2 + 2 + 2 + 2 + 2 + 2 = 14."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use counters, bottle tops, drawings or an array. Teacher models one example; count equal groups.","Show, point to, say, sign, dictate or write the total for each group."],
      developing:["BRONZE: draw equal groups or use repeated addition if helpful.","Write one multiplication sentence and explain what the factors represent."],
      expected:["SILVER: solve independently using multiplication, arrays or repeated addition.","Create a real-life equal-group story and solve it."],
      extension:["GOLD: represent multiplication with equal groups, an array and repeated addition.","Create two different equal-group stories with a product of 12 and justify both."]
    };
    return {
      title:"Day 7 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:7,topic:"Multiplication as equal groups and arrays",
      readingText:"Multiplication can describe equal groups. Three groups of four means 4 + 4 + 4 = 12, so 3 × 4 = 12. An array arranges objects in equal rows and columns.",
      instructions:"Original PacEdu practice draft. Confirm this skill and progression in the current approved Class 3 sequence before use. Accept accessible response methods and concrete materials.",
      tasks:tasks[band].concat(["Teacher marking guide: 1 mark per core question (4 marks). Check equal groups and correct products."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?4:band==="developing"?5:band==="expected"?6:8,
      teacherCheck:"Mark the actual response. Record independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not permanent learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay8(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["3 rows of 4 counters make how many?","12",["10","11","13"],0,"There are 4 + 4 + 4 = 12 counters."],
      ["4 rows of 3 counters make how many?","12",["9","10","15"],0,"There are 3 + 3 + 3 + 3 = 12 counters."],
      ["Which sentence matches 5 rows of 2?","5 × 2 = 10",["5 + 2 = 7","5 × 3 = 15","2 × 2 = 4"],0,"Five equal rows of two make ten."],
      ["An array has 3 rows and 6 in each row. How many?","18",["9","15","21"],0,"3 × 6 = 18."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: build or feel two arrays using counters. Count each row, then count all; teacher models one array.","Show, point to, say, sign, dictate or write the total."],
      developing:["BRONZE: draw arrays and label rows and columns. Use repeated addition to check.","Complete 3 × 4 and 4 × 3 and describe what stays the same."],
      expected:["SILVER: represent multiplication with rows × items per row. Compare a turned array and explain the total.","Draw arrays for 3 × 5 and 5 × 3 and write repeated addition."],
      extension:["GOLD: use arrays to reason about factor order. Justify with a diagram or accessible model.","Show 4 × 6 and 6 × 4; explain equal products and different row/column descriptions."]
    };
    return {
      title:"Day 8 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:8,topic:"Use arrays to represent and compare multiplication",
      readingText:"An array is an arrangement in equal rows and columns. Three rows of four counters show 3 × 4 = 12. Turning the array gives four rows of three, or 4 × 3 = 12. The total stays the same.",
      instructions:"Original PacEdu practice draft. Confirm this skill and progression in the current approved Class 3 sequence before use. Accept accessible response methods and concrete materials.",
      tasks:tasks[band].concat(["Teacher marking guide: 1 mark per core question (4 marks). Check array interpretation and correct products."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?4:band==="developing"?5:band==="expected"?6:8,
      teacherCheck:"Mark the actual response. Record independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not permanent learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay9(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["Four bags hold 3 apples each. How many apples?","12",["7","9","16"],0,"4 × 3 = 12 apples."],
      ["Six rows have 5 plants in each row. How many plants?","30",["11","25","35"],0,"6 × 5 = 30 plants."],
      ["Three teams have 8 players each. How many players?","24",["11","21","32"],0,"3 × 8 = 24 players."],
      ["Five packets hold 4 crayons each. How many crayons?","20",["9","15","25"],0,"5 × 4 = 20 crayons."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use objects, counters or pictures for each group. Teacher reads each problem aloud and models finding groups and items per group.","Make equal groups and show, point to, say, sign, dictate or write the total."],
      developing:["BRONZE: identify the number of groups and items in each group. Draw or use repeated addition.","Write a multiplication sentence for one word problem and solve it."],
      expected:["SILVER: choose multiplication, an array or repeated addition. Label both factors and explain them.","Create an equal-group story, write the equation and solve it."],
      extension:["GOLD: solve and justify why multiplication fits; check with an array or repeated addition.","Create two different equal-group problems with the same product and compare."]
    };
    return {
      title:"Day 9 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:9,topic:"Solve equal-group multiplication word problems",
      readingText:"When a problem has equal groups, multiplication can help. Find how many groups and how many items in each group. Multiply to find the total. Check with an array or repeated addition.",
      instructions:"Original PacEdu practice draft. Confirm this skill and sequence in the current approved Class 3 sequence before use. Accept accessible response methods and concrete materials.",
      tasks:tasks[band].concat(["Teacher marking guide: 1 mark per core question (4 marks). Check correct total and interpretation of equal groups."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?4:band==="developing"?5:band==="expected"?6:8,
      teacherCheck:"Mark the actual response. Record independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not permanent learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; confirm taught range and map the official source before learner release."
    };
  }
  function makeClass3MathDay10(ability) {
    var band=["support","developing","expected","extension"].indexOf(ability)>=0?ability:"developing";
    var items=[
      ["8 + 3 = ?","11",["10","12","13"],0,"Count on three from 8: 9, 10, 11."],
      ["24 + 5 = ?","29",["28","30","35"],0,"24 + 5 = 29."],
      ["23 + 14 = ?","37",["27","36","38"],0,"20 + 10 = 30 and 3 + 4 = 7; total 37."],
      ["36 + 42 = ?","78",["68","77","88"],0,"30 + 40 = 70 and 6 + 2 = 8; total 78."]
    ];
    var questions=items.map(function(q,i){return {number:i+1,type:"Multiple choice",prompt:q[0],options:[q[1]].concat(q[2]),answer:q[1],correctOption:q[3],why:q[4]};});
    var tasks={
      support:["COPPER: use counters or drawn objects. Teacher reads and models counting on from the larger number.","Use a number line or ten-frame; show, point to, say, sign, dictate or write the answer."],
      developing:["BRONZE: circle the starting number and underline how many more. Use a number line or split the added number into tens and ones.","Solve 24 + 5 and 32 + 6, showing the jumps or place value."],
      expected:["SILVER: add two-digit numbers without regrouping. Show tens and ones or write a vertical calculation.","Solve 23 + 14 and 42 + 25; check with a different method."],
      extension:["GOLD: solve, represent and explain. Check with a second strategy and estimate reasonableness.","Solve 36 + 42 in two ways and create two different problems with a total of 78."]
    };
    return {
      title:"Day 10 — Mathematics — Class 3 — "+band,
      level:"Class 3",subject:"Mathematics",ability:band,day:10,topic:"Addition strategies using counting on and tens and ones",
      readingText:"You can add by counting on, using a number line, or splitting numbers into tens and ones. For example, 23 + 14 = (20 + 10) + (3 + 4) = 30 + 7 = 37.",
      instructions:"Original PacEdu practice draft. Confirm the number range and regrouping boundary in the current approved Class 3 sequence before use. Accept accessible response methods.",
      tasks:tasks[band].concat(["Teacher marking guide: 1 mark per core question (4 marks). Check calculation and representation or explanation."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?4:band==="developing"?5:band==="expected"?6:8,
      teacherCheck:"Mark the actual response. Record independent / with support / not yet demonstrated / not observed. Keep answer key in teacher view.",
      differentiationNote:"Ability pathways are flexible supports, not permanent learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator not yet verified; confirm number range, regrouping expectations and map the official source before learner release."
    };
  }
  function makeMathematicsBulkDraft(level, day, ability) {
    var grade = levels.indexOf(level);
    if (grade < 0) grade = 1;
    var bands = ["support","developing","expected","extension"];
    var bandIndex = bands.indexOf(ability);
    if (bandIndex < 0) bandIndex = 1;
    var week = Math.max(0, Math.floor((Number(day) - 2) / 5));
    var lessonDay = Math.max(0, (Number(day) - 2) % 5);
    var early = grade <= 2;
    var primary = grade >= 3 && grade <= 8;
    var earlyWeeks = [
      ["Counting and matching", "count"],["Number names and order","count"],["Joining groups","addition"],
      ["Taking away","subtraction"],["Repeating patterns","pattern"],["2D and 3D shapes","geometry"],
      ["Length and comparison","measurement"],["Daily routines and time","time"],["Coins and simple money","money"],
      ["Equal groups","multiplication"],["Sharing fairly","division"],["Fractions of sets","fraction"],
      ["Mass and capacity","measurement"],["Position and direction","pattern"],["Sorting and simple data","data"],
      ["Number facts","addition"],["Addition strategies","addition"],["Subtraction strategies","subtraction"],
      ["Shape and pattern investigation","geometry"],["Measure and compare","measurement"],
      ["Everyday problem solving","money"],["Review and explain","mixed"],["Mathematics mini-project","mixed"]
    ];
    var primaryWeeks = [
      ["Place value and number sense","count"],["Addition strategies","addition"],["Subtraction strategies","subtraction"],
      ["Multiplication facts and groups","multiplication"],["Division and sharing","division"],["Patterns and rules","pattern"],
      ["Fractions and equivalence","fraction"],["Decimals and money","money"],["Length and unit conversion","measurement"],
      ["Mass and capacity","measurement"],["Time and elapsed time","time"],["Perimeter and area","geometry"],
      ["Shapes and angles","geometry"],["Position and coordinates","pattern"],["Data tables and graphs","data"],
      ["Averages and data interpretation","data"],["Factors and multiples","multiplication"],["Ratio and proportion","ratio"],
      ["Multi-step problem solving","mixed"],["Geometry in real life","geometry"],["Operations and estimation","mixed"],
      ["Review and explain","mixed"],["Mathematics investigation","mixed"]
    ];
    var secondaryWeeks = [
      ["Number systems and estimation","count"],["Indices and standard form","multiplication"],["Ratio, rate and percentage","ratio"],
      ["Algebraic expressions","algebra"],["Linear equations","algebra"],["Sequences and patterns","pattern"],
      ["Functions and graphs","algebra"],["Measurement and units","measurement"],["Angle facts and geometry","geometry"],
      ["Area, surface area and volume","geometry"],["Transformations and coordinates","geometry"],["Trigonometry foundations","geometry"],
      ["Statistics and data analysis","data"],["Probability","probability"],["Financial mathematics","percent"],
      ["Sets and logical reasoning","pattern"],["Inequalities","algebra"],["Simultaneous equations","algebra"],
      ["Quadratic relationships","algebra"],["Coordinate geometry","geometry"],["Vectors and matrices","algebra"],
      ["Review and mathematical reasoning","mixed"],["Mathematical investigation","mixed"]
    ];
    var weeks = early ? earlyWeeks : primary ? primaryWeeks : secondaryWeeks;
    var entry = weeks[week % weeks.length];
    var topic = entry[0], kind = entry[1];
    if (lessonDay === 1) topic += " — represent and model";
    else if (lessonDay === 2) topic += " — guided practice";
    else if (lessonDay === 3) topic += " — independent practice";
    else if (lessonDay === 4) topic += " — apply and explain";
    var difficulty = Math.max(1, grade + bandIndex - 1);
    var seed = Math.max(1, Number(day) || 2) * 13 + grade * 17 + bandIndex * 19;
    var items = [];
    function addItem(prompt, answer, explanation, numeric) {
      var a = String(answer);
      var opts = [a];
      var base = numeric === undefined ? Number(answer) : numeric;
      if (isFinite(base)) {
        [1,2,3].forEach(function(delta){var v=String(base+delta);if(opts.indexOf(v)<0)opts.push(v);});
        var delta=1;
        while(opts.length<4){var v=String(base-delta);if(opts.indexOf(v)<0)opts.push(v);delta+=1;}
      } else {
        ["Not enough information","The opposite operation","A different value"].forEach(function(v){if(opts.indexOf(v)<0&&opts.length<4)opts.push(v);});
      }
      items.push({prompt:prompt,answer:a,options:opts.slice(0,4),correctOption:0,why:explanation});
    }
    for (var q=0;q<4;q++) {
      var x=2+((seed+q*7)%Math.max(6,5+difficulty*4));
      var y=2+((seed+q*11+3)%Math.max(5,4+difficulty*3));
      if (kind==="count") {
        var n=10+((seed+q*5)%Math.max(10,grade*grade*4+10));
        addItem("What is "+(q===0?"one more than ":q===1?"one less than ":"the value of ")+n+"?",q===0?n+1:q===1?n-1:n,"Use the number sequence and place value.",q===0?n+1:q===1?n-1:n);
      } else if (kind==="addition" || kind==="mixed") {
        var sum=x+y;
        addItem("Calculate "+x+" + "+y+".",sum,x+" + "+y+" = "+sum+".",sum);
      } else if (kind==="subtraction") {
        var larger=x+y, diff=larger-x;
        addItem("Calculate "+larger+" − "+x+".",diff,larger+" − "+x+" = "+diff+".",diff);
      } else if (kind==="multiplication") {
        var product=x*y;
        addItem("Calculate "+x+" × "+y+".",product,x+" groups of "+y+" make "+product+".",product);
      } else if (kind==="division") {
        var quotient=x, divisor=y, dividend=quotient*divisor;
        addItem("Calculate "+dividend+" ÷ "+divisor+".",quotient,divisor+" × "+quotient+" = "+dividend+".",quotient);
      } else if (kind==="pattern") {
        var step=1+(seed%5), start=x;
        addItem("The pattern is "+start+", "+(start+step)+", "+(start+2*step)+", __. What comes next?",start+3*step,"Add "+step+" each time.",start+3*step);
      } else if (kind==="geometry") {
        if (early) {
          var sides=q%2===0?3:4, shape=q%2===0?"triangle":"square";
          addItem("How many sides does a "+shape+" have?",sides,"A "+shape+" has "+sides+" sides.",sides);
        } else {
          var length=x+2, width=y, area=length*width;
          if(q%2===0) addItem("A rectangle is "+length+" units long and "+width+" units wide. What is its area?",area,"Area = length × width = "+area+".",area);
          else addItem("A rectangle has sides "+length+" and "+width+" units. What is its perimeter?",2*(length+width),"Perimeter = 2 × ("+length+" + "+width+") = "+(2*(length+width))+".",2*(length+width));
        }
      } else if (kind==="measurement") {
        if (early) {
          var combined=x+y;
          addItem("A ribbon is "+x+" units long and another is "+y+" units long. What is their total length?",combined,"Add the two lengths.",combined);
        } else if (primary && grade<=5) {
          var cm=(x+1)*10, mm=cm*10;
          addItem("Convert "+cm+" centimetres to millimetres.",mm,"1 centimetre equals 10 millimetres.",mm);
        } else {
          var cm=(x+1)*10;
          addItem("Convert "+cm+" centimetres to metres.",cm/100,"100 centimetres make 1 metre.",cm/100);
        }
      } else if (kind==="money") {
        var cost=x, quantity=y, total=cost*quantity;
        addItem("One item costs $"+cost+". What is the cost of "+quantity+" items?",total,quantity+" × $"+cost+" = $"+total+".",total);
      } else if (kind==="fraction") {
        var even=2*(x+y);
        addItem("What is one half of "+even+"?",even/2,"One half means divide by 2.",even/2);
      } else if (kind==="data") {
        if (early) {
          var totalCount=x+y;
          addItem("A class sorts "+x+" red counters and "+y+" blue counters. How many counters are there altogether?",totalCount,"Add the two groups.",totalCount);
        } else if (primary && grade<=5) {
          var d1=x,d2=x+2,d3=x+4,d4=x+6,totalData=d1+d2+d3+d4;
          addItem("Add the four data values "+d1+", "+d2+", "+d3+" and "+d4+".",totalData,"Add each recorded value.",totalData);
        } else {
          var d1=x,d2=x+2,d3=x+4,d4=x+6,mean=d1+d2+d3+d4;
          addItem("Find the mean of "+d1+", "+d2+", "+d3+" and "+d4+".",mean/4,"Add the values and divide by 4.",mean/4);
        }
      } else if (kind==="algebra") {
        var solution=x, constant=y, total=solution+constant;
        addItem("Solve for n: n + "+constant+" = "+total+".",solution,"Subtract "+constant+" from both sides.",solution);
      } else if (kind==="ratio") {
        var r=x*2, ratio=x+":"+r;
        addItem("Simplify the ratio "+r+":"+ (r*2)+".", "1:2","Divide both parts by the same common factor.");
      } else if (kind==="percent") {
        var base=4*x, percent=base/4;
        addItem("Find 25% of "+base+".",percent,"25% is one quarter.",percent);
      } else if (kind==="probability") {
        addItem("A bag has "+x+" red counters and "+y+" blue counters. What is the probability of choosing red?",x+"/"+(x+y),"Favourable outcomes divided by total outcomes.");
      } else if (kind==="time") {
        var mins=(x%5+1)*5;
        addItem("How many minutes are in "+(mins/5)+" groups of 5 minutes?",mins,"Multiply the number of groups by 5.",mins);
      } else {
        var val=x+y; addItem("Calculate "+x+" + "+y+".",val,"Add the two numbers.",val);
      }
    }
    var questions=items.map(function(item,index){return {number:index+1,type:"Multiple choice",prompt:item.prompt,options:item.options,answer:item.answer,correctOption:item.correctOption,why:item.why};});
    var abilityTasks={
      support:["COPPER: use counters, a number line, shapes or a worked example. Teacher may model Question 1.","Point, say, sign, use AAC, dictate or write; show the steps with objects or drawings."],
      developing:["BRONZE: try each question independently; use one hint or model if needed.","Show your working and check one answer with a second method."],
      expected:["SILVER: complete independently and explain the strategy used.","Show working for all calculations and check the reasonableness of answers."],
      extension:["GOLD: solve independently, compare strategies and create a related challenge.","Explain why a possible incorrect answer is wrong and justify your method."]
    };
    return {
      title:"Day "+day+" — Mathematics — "+level+" — "+(bands[bandIndex]||"developing"),
      level:level,subject:"Mathematics",ability:bands[bandIndex],day:Number(day),topic:topic,
      readingText:"PacEdu Mathematics daily draft. Focus: "+topic+". Use the worked example, practice the questions and explain or show your strategy.",
      instructions:"This is a PACEDU_SUGGESTED_DRAFT generated from the shared Mathematics template. Check the class scope, number range and current school sequence before learner use.",
      tasks:abilityTasks[bands[bandIndex]].concat(["Teacher check: review the learner's working and use the separate answer key."]),
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:bandIndex===0?4:bandIndex===1?5:bandIndex===2?6:8,
      teacherCheck:"Mark the response and working; record independent / with support / not yet demonstrated / not observed.",
      differentiationNote:"Four pathways keep the same daily focus with scaffolds or extension; ability is flexible and evidence-based.",
      status:"PENDING_TEACHER_REVIEW",
      sourceNote:"PACEDU_SUGGESTED_DRAFT. official Fiji Mathematics syllabus, edition/page and exact achievement indicator are not yet mapped for this generated slot; verify before learner release."
    };
  }

  // Curated Class 3 Day 2 subject drafts. These are distinct from the legacy
  // rotating sample packs and remain blocked from release pending source/review.
  function makeClass3SubjectDay2(subject, ability) {
    var band = ["support","developing","expected","extension"].indexOf(ability) >= 0 ? ability : "developing";
    var bank = {
      "Science": {
        topic:"Living things: needs of a plant",
        passage:"A young bean plant grows in soil. Its roots take in water. Its leaves receive light. The stem supports the plant. A class observes two similar plants and records what each one receives.",
        items:[
          ["Which part takes in water from the soil?","Roots",["Leaves","Flower","Fruit"],"Roots absorb water from the soil."],
          ["What do leaves receive from the environment?","Light",["Stones","Plastic","Sand only"],"Leaves receive light."],
          ["What is one job of the stem?","To support the plant",["To make soil","To collect stones","To become a root"],"The stem supports the plant."],
          ["What should learners do to compare two plants fairly?","Keep other conditions the same when testing one change",["Change every condition at once","Stop recording observations","Use different plant types and different pots"],"A fair comparison changes one factor and keeps others consistent."]
        ],
        tasks:["COPPER: use a real plant or picture. Point to roots, stem and leaves; match each part to its job.","BRONZE: label a plant diagram and answer the four questions.","SILVER: explain how roots, stem and leaves help a plant survive.","GOLD: plan a fair test of one plant need. State what changes, what stays the same and what you will measure."]
      },
      "Social Studies": {
        topic:"Community roles and shared services",
        passage:"A community includes people who live and work in the same area. A nurse helps people stay healthy. A farmer grows food. A bus driver transports passengers. Community members can help keep shared places clean and safe.",
        items:[
          ["Who helps people stay healthy?","A nurse",["A bus driver","A farmer","A builder only"],"The passage says a nurse helps people stay healthy."],
          ["What does a farmer grow?","Food",["Bus tickets","Road signs","School bells"],"The passage says a farmer grows food."],
          ["Which is a shared place in a community?","A public park",["One person's locked cupboard","A private bedroom","A personal school bag"],"A public park is used by community members."],
          ["How can learners care for a shared place?","Put rubbish in the correct bin and respect the space",["Damage equipment","Leave litter behind","Stop others from using it"],"Responsible care keeps shared places clean and safe."]
        ],
        tasks:["COPPER: match community helpers to picture cards and name one way each helps.","BRONZE: answer the questions and identify one shared place near your home or school.","SILVER: explain how two different community roles depend on one another.","GOLD: propose a simple community improvement. Identify who should be involved and explain why."]
      },
      "Healthy Living": {
        topic:"Handwashing and preventing the spread of germs",
        passage:"Germs can move from hands to food, faces and shared objects. Wash hands with clean running water and soap, rub all parts of the hands, rinse and dry them safely. Wash before eating and after using the toilet.",
        items:[
          ["What should be used with clean water to wash hands?","Soap",["Paint","Soil","Cooking oil"],"The passage says to use soap and clean water."],
          ["When should hands be washed?","Before eating",["Only once a week","Only after sleeping","Never after using the toilet"],"The passage names before eating and after using the toilet."],
          ["Which handwashing step comes after rubbing?","Rinse",["Touch food immediately","Wipe on a dirty surface","Play in the soil"],"The passage gives the sequence: rub, rinse and dry."],
          ["Why is handwashing important?","It helps reduce the spread of germs",["It makes germs grow faster","It replaces safe food storage","It means clean water is unnecessary"],"Handwashing helps prevent germs spreading."]
        ],
        tasks:["COPPER: practise the handwashing actions using a picture sequence; name or point to soap and water.","BRONZE: put the handwashing steps in order and answer the questions.","SILVER: explain two times when handwashing is important and why.","GOLD: design a clear handwashing reminder for younger learners. Include the steps and two key times."]
      },
      "Physical Education": {
        topic:"Movement skills: balance and safe space",
        passage:"A balanced movement uses controlled body position. Learners can practise standing on one foot, walking along a marked line and stopping safely on a signal. They need enough space and should check that the floor is clear.",
        items:[
          ["What does balance involve?","Controlled body position",["Running without looking","Pushing another learner","Closing the eyes while moving quickly"],"Balance requires control of body position."],
          ["Which activity practises balance?","Standing on one foot",["Throwing litter","Climbing an unsafe fence","Running into others"],"Standing on one foot challenges balance."],
          ["What should learners check before moving?","That the floor and space are clear",["That bags block the path","That the floor is slippery","That others are in the way"],"A clear space helps prevent collisions and falls."],
          ["What is a safe response to the stop signal?","Stop under control and keep personal space",["Keep running into the group","Push past others","Fall deliberately"],"Stopping under control protects everyone."]
        ],
        tasks:["COPPER: try a supported balance beside a safe wall or chair; stop when the signal is given.","BRONZE: practise two balance movements and describe one safety rule.","SILVER: compare two balance activities and explain which needs more control.","GOLD: create a short balance sequence with a safe start, movement and stop. Explain how to adapt it for different abilities."]
      },
      "Arts and Crafts": {
        topic:"Line, shape and pattern in a local environment",
        passage:"Artists can observe lines and shapes in the environment. A leaf may have curved edges and branching veins. A woven mat may show repeated shapes. Artists can make a pattern by repeating a line, shape or colour.",
        items:[
          ["Which feature can be seen in a leaf?","Curved edges and veins",["Only square corners","A metal handle","Printed numbers"],"Leaves commonly show curved edges and branching veins."],
          ["What makes a repeated pattern?","Repeating a line, shape or colour",["Using unrelated marks only","Removing every shape","Making no repeated feature"],"A pattern repeats one or more visual features."],
          ["Which is an example of a shape?","Circle",["Loud sound","Warm smell","Fast movement"],"A circle is a two-dimensional shape."],
          ["How can learners make an original pattern respectfully?","Observe local designs and create their own arrangement",["Copy a sacred design without permission","Claim another artist's work","Damage a cultural object"],"Create original work and respect cultural ownership."]
        ],
        tasks:["COPPER: trace or feel simple lines and shapes; repeat one shape to make a pattern.","BRONZE: draw a repeating pattern inspired by a leaf, shell or woven object.","SILVER: label the repeated feature and explain how it creates rhythm.","GOLD: design an original pattern and explain the choices of line, shape and colour. Avoid copying restricted cultural designs."]
      },
      "Music": {
        topic:"Beat, rhythm and listening",
        passage:"A steady beat is a regular pulse in music. A rhythm is a pattern of long and short sounds or silences. Learners can tap a steady beat, listen for a repeated rhythm and take turns leading a safe body-percussion pattern.",
        items:[
          ["What is a steady beat?","A regular pulse",["A random loud noise","A written paragraph","A silent picture"],"A beat is a regular pulse."],
          ["What can a rhythm include?","Long and short sounds or silences",["Only colours","Only numbers","Only pictures"],"Rhythm arranges sounds and silences over time."],
          ["Which action can show a beat?","Tapping evenly",["Tapping at random without listening","Shouting over others","Ignoring the music"],"Even tapping can represent a steady pulse."],
          ["How should a group take turns leading?","Listen, wait and follow the agreed signal",["All lead at once","Make unsafe loud sounds near ears","Refuse to let others participate"],"Turn-taking and listening support group music-making."]
        ],
        tasks:["COPPER: feel or hear a steady pulse and tap, sign or indicate each beat with support.","BRONZE: tap four even beats, then copy a short sound-and-silence pattern.","SILVER: create and perform a two-part rhythm; identify the steady beat beneath it.","GOLD: lead a short group rhythm using a clear start and stop signal. Explain how you kept the beat steady."]
      },
      "Digital Literacy": {
        topic:"Digital safety: private information and trusted adults",
        passage:"A device can store and share information. A password should be kept private. Learners should not share their home address, phone number or password with strangers online. If a message feels unsafe or confusing, stop and tell a trusted adult.",
        items:[
          ["What should be kept private?","A password",["A public class topic","A school subject name","A weather observation"],"Passwords protect access and should not be shared."],
          ["Which detail is personal information?","A home address",["A general question about plants","The name of a subject","A public safety poster"],"A home address can identify where someone lives."],
          ["What should a learner do about an unsafe message?","Stop and tell a trusted adult",["Reply with private details","Share the message with strangers","Arrange to meet the sender"],"A trusted adult can help respond safely."],
          ["Why should a password be strong and private?","To help protect an account",["To make an account public","To let strangers sign in","To replace adult support"],"A private password helps prevent unauthorised access."]
        ],
        tasks:["COPPER: sort picture cards into private and safe-to-share information with adult support.","BRONZE: identify two private details and practise what to do if a message feels unsafe.","SILVER: explain why passwords and home addresses must be protected.","GOLD: create a simple three-step response plan for an unsafe online message. Include a trusted adult."]
      }
    };
    var chosen = bank[subject];
    if (!chosen) return null;
    var questions = chosen.items.map(function(item, index) {
      return {number:index+1,type:"Multiple choice",prompt:item[0],options:[item[1]].concat(item[2]),answer:item[1],correctOption:0,why:item[3]};
    });
    return {
      title:"Day 2 — "+subject+" — Class 3 — "+band,
      level:"Class 3",subject:subject,ability:band,day:2,topic:chosen.topic,
      readingText:chosen.passage,
      instructions:"Read or listen to the passage. Complete the four questions and the pathway task. You may respond by speaking, signing, pointing, using AAC, drawing or writing where suitable.",
      tasks:[chosen.tasks[["support","developing","expected","extension"].indexOf(band)],"Complete the four questions. Show evidence, working or a practical demonstration where suitable.","Teacher: use the answer guide after the learner responds; record independent, supported, not yet demonstrated or not observed."],
      questions:questions,
      answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?2:band==="developing"?4:band==="expected"?6:8,
      teacherCheck:"Check the actual response and subject-specific evidence. Accept accessible response modes; keep the answer guide in teacher view.",
      differentiationNote:"Copper, Bronze, Silver and Gold are flexible support/challenge pathways, not fixed learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      contentCompleteness:"AUTHORED_SAMPLE",
      uniqueDailyContentVerified:true,
      releaseEligible:false,
      sourceNote:"PACEDU_SUGGESTED_DRAFT. Original Class 3 Day 2 subject-specific sample; current Fiji Ministry syllabus, edition/page, subject applicability and exact achievement indicator are not yet verified. Map the official source and complete teacher review before learner release."
    };
  }


  function makeClass3SubjectDay3(subject, ability) {
    var band = ["support","developing","expected","extension"].indexOf(ability) >= 0 ? ability : "developing";
    var bank = {
      "Science": {
        topic:"Materials: observe and compare properties",
        passage:"A class examines a wooden spoon, a metal spoon and a plastic spoon. Learners observe whether each object is hard or soft, smooth or rough, and whether it bends easily. They record observations before deciding which material suits a task.",
        items:[
          ["Which property describes how easily an object changes shape when pushed?","Flexibility",["Colour","Length","Smell"],"Flexibility describes how easily a material bends or changes shape."],
          ["Which tool is useful for recording observations?","A labelled table",["A guess made later","An unrelated story","An empty container"],"A labelled table helps organise observations."],
          ["Why should learners observe before choosing a material?","To use evidence about its properties",["To choose only by its name","To avoid comparing objects","To make every object identical"],"Material choice should be based on relevant observed properties."],
          ["A spoon must safely hold hot soup. What should be considered?","Whether the material is suitable for heat and safe to hold",["Only whether it is brightly coloured","Whether it is the heaviest object","Whether it makes a loud sound"],"Heat suitability and safe handling matter when selecting a spoon."]
        ],
        tasks:["COPPER: touch or view safe material samples and match hard/soft or smooth/rough labels.","BRONZE: record two properties for each of two safe objects.","SILVER: compare three materials and recommend one for a stated use with evidence.","GOLD: design a fair comparison of two materials for one purpose. Identify the property, method and safety precautions."]
      },
      "Social Studies": {
        topic:"Maps, symbols and directions",
        passage:"A simple map shows places from above. A title tells what the map represents. Symbols stand for features such as a school, road or river. A key explains the symbols. Direction words such as north, south, east and west help people describe locations.",
        items:[
          ["What does a map key explain?","The meaning of map symbols",["The map's price","The weather tomorrow","The names of map makers only"],"A key explains what each symbol represents."],
          ["What view does a simple map usually show?","A view from above",["A view from underground","A close-up of one person's face","A view inside a closed box"],"Maps commonly represent places as seen from above."],
          ["Which direction is opposite east?","West",["North","South","Up"],"West is opposite east."],
          ["Why should a map include a title?","So readers know what area or topic it shows",["To hide the map's purpose","To replace every symbol","To show the paper's weight"],"A title identifies the map's subject or area."]
        ],
        tasks:["COPPER: match three familiar place pictures to symbols on a simple map.","BRONZE: use a map key to identify a school, road and river symbol.","SILVER: describe a route between two places using direction words.","GOLD: draw a simple map of a familiar safe area, add a title and key, and explain one route."]
      },
      "Healthy Living": {
        topic:"Food groups and a balanced meal",
        passage:"Different foods provide different nutrients. A varied meal can include vegetables and fruit, staple foods such as root crops or rice, and protein foods such as beans, eggs or fish. Safe drinking water is important. Food choices should respect health needs, availability and culture.",
        items:[
          ["Which food is an example of a protein source?","Beans",["Sugar only","Cooking salt","Water"],"Beans provide protein."],
          ["Why include different kinds of food?","Different foods provide different nutrients",["Every food has exactly the same nutrients","Variety removes the need for water","Only one food group is needed"],"A varied diet helps provide a range of nutrients."],
          ["Which drink is important for hydration?","Safe drinking water",["Paint","Sea water without treatment","Cooking oil"],"Safe drinking water supports hydration."],
          ["What is a sensible way to plan a meal?","Include a variety of available foods and consider health needs",["Choose only one food every day","Ignore allergies and health needs","Avoid all vegetables and fruit"],"Balanced planning considers variety, availability and individual needs."]
        ],
        tasks:["COPPER: sort food pictures into fruit/vegetables, staple foods and protein foods.","BRONZE: make a simple meal picture using at least three food groups.","SILVER: explain how the foods in a meal provide variety.","GOLD: plan a balanced meal using locally available foods; justify choices and note any health or cultural needs."]
      },
      "Physical Education": {
        topic:"Locomotor movement and changing direction safely",
        passage:"Locomotor movements carry the body from one place to another. Walking, jogging, hopping and skipping are examples. Learners practise in a clear space, look ahead, control their speed and keep a safe distance from others.",
        items:[
          ["Which is a locomotor movement?","Hopping",["Standing still","Sitting quietly","Holding a pencil"],"Hopping moves the body from place to place."],
          ["What should learners check before moving?","That the activity area is clear",["That the path is blocked","That the floor is wet","That people are standing in the route"],"A clear area reduces the risk of collision or falls."],
          ["What helps a learner change direction safely?","Slow down and look where they are going",["Close their eyes","Push another learner","Turn suddenly into a crowded space"],"Controlled speed and looking ahead support safe movement."],
          ["Why keep a safe distance?","To reduce collisions and allow movement",["To stop everyone participating","To make the space unsafe","To prevent listening to instructions"],"Personal space helps prevent collisions."]
        ],
        tasks:["COPPER: practise walking between markers with support and stop at a signal.","BRONZE: show two locomotor movements while keeping safe space.","SILVER: combine three movements and change direction on a signal under control.","GOLD: create a short movement pathway with safe changes of direction; explain adaptations for different mobility needs."]
      },
      "Arts and Crafts": {
        topic:"Texture: observe, describe and create",
        passage:"Texture describes how a surface feels or appears to feel. A leaf may feel smooth or slightly rough. Sandpaper feels rough. A drawing can suggest texture through repeated lines, dots or shading. Artists should use safe materials and ask before handling objects that belong to others.",
        items:[
          ["What does texture describe?","How a surface feels or appears to feel",["How heavy a sound is","How far a place is","How quickly a person runs"],"Texture relates to the surface quality."],
          ["Which mark-making method can suggest a rough surface?","Repeated short lines or dots",["A blank page only","One unrelated number","A spoken greeting"],"Repeated marks can create the appearance of roughness."],
          ["What should learners do before handling someone else's object?","Ask permission",["Take it without asking","Hide it","Damage it to test the surface"],"Respectful making includes permission and care."],
          ["How can a learner compare two textures safely?","Observe or touch safe samples and describe the difference",["Taste the samples","Touch unknown chemicals","Use sharp tools without guidance"],"Safe observation and description support comparison."]
        ],
        tasks:["COPPER: explore teacher-approved safe texture cards; match smooth and rough.","BRONZE: make a rubbing or drawing that shows two different textures.","SILVER: label and compare textures using clear descriptive words.","GOLD: create an artwork showing at least three textures and explain the techniques used."]
      },
      "Music": {
        topic:"Pitch: high and low sounds",
        passage:"Pitch describes how high or low a sound is. A short musical pattern may move from a low sound to a high sound and back again. Learners can listen, hum comfortably, use an instrument or show pitch direction with hand movements. No one should force their voice or play sounds at unsafe volume.",
        items:[
          ["What does pitch describe?","How high or low a sound is",["How long a story is","How bright a colour is","How heavy an object is"],"Pitch describes highness or lowness of sound."],
          ["Which pair shows a pitch contrast?","A low note and a high note",["Two different colours","A long road and a short road","A heavy bag and a light bag"],"Low and high notes contrast in pitch."],
          ["How can a learner show pitch direction without singing?","Move a hand up for higher and down for lower",["Close the book","Turn away from the group","Run around the room"],"Hand movement can represent rising and falling pitch."],
          ["What is a safe sound-making rule?","Use comfortable volume and do not force the voice",["Shout close to someone's ear","Play as loudly as possible","Continue if someone signals discomfort"],"Comfortable volume protects hearing and voices."]
        ],
        tasks:["COPPER: listen to or feel safe high/low sound examples and point or move a hand up/down.","BRONZE: copy a two-sound high/low pattern using voice, instrument or gesture.","SILVER: create a four-sound pattern that rises and falls; show its pitch shape.","GOLD: compose and lead a short pitch pattern, then explain how another learner can represent it accessibly."]
      },
      "Digital Literacy": {
        topic:"Digital devices: input, processing and output",
        passage:"A digital device receives input, processes information and provides output. A keyboard or touchscreen can be used to enter information. The device processes the input using instructions. The screen or speaker can provide output. Different people may use different input and output methods.",
        items:[
          ["Which is an example of input?","Typing on a keyboard",["Reading a screen","Hearing a speaker","Looking at a printed page"],"Typing enters information into a device."],
          ["What does processing mean in this simple model?","The device works with input using instructions",["The screen is cleaned","The device is switched off forever","A person walks away"],"Processing is the device working with information."],
          ["Which is an output?","Sound from a speaker",["A key being pressed","A finger touching the screen","A button being clicked"],"A speaker provides output."],
          ["Why might a touchscreen or voice input help different users?","It provides another way to enter information",["It removes the need for safe use","It guarantees every task is correct","It shares private details automatically"],"Alternative input methods can improve access for different users."]
        ],
        tasks:["COPPER: identify a safe input method and an output method on a familiar device or picture.","BRONZE: sort examples into input, processing or output.","SILVER: describe how information moves through a simple device task.","GOLD: diagram an accessible input-process-output sequence for a learning activity and explain one alternative access method."]
      }
    };
    var chosen = bank[subject];
    if (!chosen) return null;
    var questions = chosen.items.map(function(item, index) {
      return {number:index+1,type:"Multiple choice",prompt:item[0],options:[item[1]].concat(item[2]),answer:item[1],correctOption:0,why:item[3]};
    });
    return {
      title:"Day 3 — "+subject+" — Class 3 — "+band,
      level:"Class 3",subject:subject,ability:band,day:3,topic:chosen.topic,
      readingText:chosen.passage,
      instructions:"Read or listen to the passage. Complete the four questions and the pathway task. You may respond by speaking, signing, pointing, using AAC, drawing or writing where suitable.",
      tasks:[chosen.tasks[["support","developing","expected","extension"].indexOf(band)],"Complete the four questions. Show evidence, working or a practical demonstration where suitable.","Teacher: use the answer guide after the learner responds; record independent, supported, not yet demonstrated or not observed."],
      questions:questions,
      answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?2:band==="developing"?4:band==="expected"?6:8,
      teacherCheck:"Check the actual response and subject-specific evidence. Accept accessible response modes; keep the answer guide in teacher view.",
      differentiationNote:"Copper, Bronze, Silver and Gold are flexible support/challenge pathways, not fixed learner labels.",
      status:"PENDING_TEACHER_REVIEW",
      contentCompleteness:"AUTHORED_SAMPLE",
      uniqueDailyContentVerified:true,
      releaseEligible:false,
      sourceNote:"PACEDU_SUGGESTED_DRAFT. Original Class 3 Day 3 subject-specific sample; current Fiji Ministry syllabus, edition/page, subject applicability and exact achievement indicator are not yet verified. Map the official source and complete teacher review before learner release."
    };
  }


  function makeClass3SubjectDay4(subject, ability) {
    var bands=["support","developing","expected","extension"];
    var band=bands.indexOf(ability)>=0?ability:"developing";
    var bank={
      "Science":{topic:"Forces: pushes and pulls",passage:"A force is a push or a pull. A learner pushes a toy cart and pulls a bucket by its handle. Friction between surfaces can slow moving objects. Learners test objects in a clear, safe area.",items:[
        ["What is a force?","A push or a pull",["A colour","A type of food","A sound only"],"A force is a push or a pull."],
        ["Which action is a pull?","Drawing a bucket towards you",["Pushing a door away","Pressing a book down","Kicking a ball away"],"A pull brings an object towards you."],
        ["What can friction do?","Slow a moving object",["Make it disappear","Turn it into water","Always make it lighter"],"Friction can oppose motion."],
        ["How can a class compare two toy carts fairly?","Use the same surface and change one factor",["Change every condition together","Guess without observing","Use an unsafe slope"],"A fair test changes one factor and keeps others the same."]],
        tasks:["COPPER: show a push and pull with a safe toy and adult support.","BRONZE: sort push and pull actions; describe what happened.","SILVER: compare how two safe surfaces affect a sliding object.","GOLD: plan a fair test of how surface type affects travel distance."]},
      "Social Studies":{topic:"Needs, wants and choices",passage:"People need food, safe water, shelter and care. Wants are things people would like but can live without. Families and communities make choices because resources can be limited. Careful choices consider needs first and avoid waste.",items:[
        ["Which is a basic need?","Safe drinking water",["A new toy each week","A decorative badge","A second television"],"Safe water is necessary for health."],
        ["Which is most likely a want?","A new game when basic needs are met",["Food for a meal","Safe shelter","Clean water"],"A want is desired but not essential."],
        ["Why do families make choices about resources?","Resources can be limited",["Every resource is unlimited","Choices have no consequences","Needs and wants are identical"],"Limited resources require decisions."],
        ["What is a responsible way to use shared resources?","Use what is needed and avoid waste",["Damage shared equipment","Take more than a fair share","Leave taps running"],"Careful use helps resources remain available."]],
        tasks:["COPPER: sort picture cards into needs and wants.","BRONZE: name three needs and two wants.","SILVER: explain why a need may come before a want.","GOLD: justify a fair, low-waste choice about a shared community resource."]},
      "Healthy Living":{topic:"Hydration and safe drinking water",passage:"The body needs water to work well. Clean drinking water replaces water lost through sweating and other body processes. In hot weather and during active play, people may need to drink more often. Store water in a clean, covered container.",items:[
        ["Why does the body need water?","To help the body work properly",["To replace every meal","To remove the need for food","To stop all tiredness"],"Water supports normal body functions."],
        ["When may a person need to drink more often?","During active play in hot weather",["Never after exercise","Only once each week","Only in a cool room"],"Heat and activity can increase water loss."],
        ["How should drinking water be stored?","In a clean, covered container",["An uncovered dirty bucket","Beside chemicals","In a fuel container"],"Clean covered storage helps prevent contamination."],
        ["What if the water source is uncertain?","Ask a trusted adult and use an approved safe source",["Drink it without checking","Assume every source is safe","Mix in an unknown substance"],"A trusted adult can help identify safe water."]],
        tasks:["COPPER: identify a clean covered water container.","BRONZE: state two times when drinking water is important.","SILVER: explain how heat and activity affect water needs.","GOLD: create a safe-water reminder covering storage and what to do when unsure."]},
      "Physical Education":{topic:"Throwing and catching safely",passage:"Throwing sends an object away from the body. Catching receives an object safely. Begin with a soft, light ball and a short distance. Partners watch the object, use a ready position and communicate. Throw only when the receiving space is clear.",items:[
        ["What does catching mean?","Receiving an object safely",["Kicking an object away","Running without looking","Hiding equipment"],"Catching means receiving an object under control."],
        ["Which equipment suits beginner practice?","A soft, light ball",["A heavy stone","A sharp object","A hard tool"],"Soft, light equipment is safer for beginners."],
        ["What should partners do before a throw?","Check the space and communicate",["Turn away without warning","Throw into a crowd","Close their eyes"],"Checking and communicating helps prevent injury."],
        ["How can a learner make catching easier?","Use a gentle, accurate throw",["Throw as hard as possible","Aim at the face","Change direction without warning"],"A controlled throw gives a partner a fair chance."]],
        tasks:["COPPER: roll or gently pass a soft ball from a short distance.","BRONZE: practise an underarm throw and two-handed catch.","SILVER: vary distance while keeping throws accurate and safe.","GOLD: design a cooperative throwing activity with safety rules and adaptations."]},
      "Arts and Crafts":{topic:"Colour mixing and contrast",passage:"Artists use colour to communicate ideas. Blue and yellow paint can mix to make green. Artists test small amounts, record what they notice and use contrast to make parts of an artwork stand out. Materials should be shared and cleaned safely.",items:[
        ["What colour can blue and yellow paint make?","Green",["Purple","Orange","Black"],"Blue and yellow commonly mix to make green."],
        ["Why test a small amount first?","To observe the result and avoid waste",["To use all paint immediately","To stop comparing colours","To wet the paper"],"A small test helps artists observe carefully."],
        ["What does contrast help an artist do?","Make parts of an artwork stand out",["Hide every shape","Remove all differences","Make it impossible to see"],"Contrast creates noticeable differences."],
        ["How can learners use materials responsibly?","Share supplies and clean tools safely",["Leave paint open to dry","Waste materials","Mix unknown substances"],"Careful use keeps materials useful and safe."]],
        tasks:["COPPER: match colour cards and observe a safe teacher-led mix.","BRONZE: mix two small amounts of paint and name the result.","SILVER: create a picture using deliberate colour contrast.","GOLD: create an artwork with a limited palette and explain how colour supports its message."]},
      "Music":{topic:"Dynamics: loud and soft sounds",passage:"Dynamics describe how loud or soft music is. A performer can change dynamics to make music expressive. A group can practise a short pattern softly and then at a comfortable louder level. Sound should never hurt or frighten listeners.",items:[
        ["What do dynamics describe?","How loud or soft music is",["How high a note is only","How long a road is","How bright a picture is"],"Dynamics describe volume."],
        ["Which word means a soft sound?","Quiet",["Loud","Fast","High"],"Quiet describes a low volume."],
        ["Why might a performer change dynamics?","To make music expressive",["To make every sound identical","To stop listening","To make the room unsafe"],"Dynamic changes add expression."],
        ["What is a safe sound level?","A comfortable level that does not hurt listeners",["The loudest possible level","A painful level","A level that ignores others"],"Safe music-making respects hearing and comfort."]],
        tasks:["COPPER: show soft and louder sounds using a hand signal.","BRONZE: perform a short pattern softly, then comfortably louder.","SILVER: use two dynamic levels and describe their effect.","GOLD: lead a group performance with planned changes and safe volume."]},
      "Digital Literacy":{topic:"Files and folders",passage:"A file stores information such as a picture, document or recording. A folder organises related files. Clear file names make work easier to find. Save work in the correct place and ask before opening or deleting an unfamiliar file.",items:[
        ["What is a folder used for?","Organising related files",["Making a device heavier","Increasing brightness","Replacing a password"],"Folders help organise files."],
        ["Which file name is clearest?","Class3_Science_PlantObservations",["newnewfinalfinal","????","untitled"],"A clear name describes the contents."],
        ["What before deleting an unfamiliar file?","Ask a trusted adult or teacher",["Delete it immediately","Share it publicly","Rename every file"],"Checking first prevents accidental loss."],
        ["Why save work in the correct folder?","So it can be found again",["So it becomes public","So it cannot be edited","So charging is unnecessary"],"Organisation makes work easier to retrieve."]],
        tasks:["COPPER: identify a file and folder from pictures.","BRONZE: sort clear and unclear example file names.","SILVER: suggest a folder and file name for a class project.","GOLD: design a folder structure and explain safe actions before moving or deleting files."]}
    };
    var chosen=bank[subject]; if(!chosen)return null;
    var questions=chosen.items.map(function(item,index){return {number:index+1,type:"Multiple choice",prompt:item[0],options:[item[1]].concat(item[2]),answer:item[1],correctOption:0,why:item[3]};});
    return {title:"Day 4 — "+subject+" — Class 3 — "+band,level:"Class 3",subject:subject,ability:band,day:4,topic:chosen.topic,readingText:chosen.passage,
      instructions:"Read or listen. Complete the questions and pathway task. Respond by speaking, signing, pointing, AAC, drawing or writing where suitable.",
      tasks:[chosen.tasks[bands.indexOf(band)],"Complete all four questions and show evidence or practical work where suitable.","Teacher: record independent, supported, not yet demonstrated or not observed."],
      questions:questions,answerKey:questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};}),
      responseLines:band==="support"?2:band==="developing"?4:band==="expected"?6:8,
      teacherCheck:"Check actual subject-specific evidence; accept accessible response modes.",
      differentiationNote:"Copper, Bronze, Silver and Gold are flexible pathways, not fixed learner labels.",
      status:"PENDING_TEACHER_REVIEW",contentCompleteness:"AUTHORED_SAMPLE",uniqueDailyContentVerified:true,releaseEligible:false,
      sourceNote:"PACEDU_SUGGESTED_DRAFT. Original Class 3 Day 4 sample. Current Fiji Ministry syllabus, edition/page, subject applicability and exact achievement indicator are not yet verified. Teacher review and source mapping are required before release."};
  }

  function make(level, subject, day, ability) {
    if (dailyBankSubjects.indexOf(subject) < 0 || !Object.prototype.hasOwnProperty.call(packs, subject)) {
      return {
        status: "NOT_FOUND",
        level: levels.indexOf(level) >= 0 ? level : null,
        subject: subject || null,
        ability: ability || null,
        day: Number(day) || null,
        title: "Worksheet unavailable — subject bank not implemented",
        topic: null,
        readingText: "",
        instructions: "No worksheet is available for this subject in the current content bank. Do not substitute another subject. Add and verify the correct subject-specific worksheet bank before assigning it.",
        tasks: [], questions: [], answerKey: [],
        contentCompleteness: "NOT_IMPLEMENTED",
        uniqueDailyContentVerified: false,
        releaseEligible: false
      };
    }
    if (level === "Class 3" && Number(day) === 2 && subject !== "Mathematics") {
      var class3SubjectDraft = makeClass3SubjectDay2(subject, ability);
      if (class3SubjectDraft) return class3SubjectDraft;
    }
    if (level === "Class 3" && Number(day) === 3 && subject !== "Mathematics") {
      var class3SubjectDay3 = makeClass3SubjectDay3(subject, ability);
      if (class3SubjectDay3) return class3SubjectDay3;
    }
    if (level === "Class 3" && Number(day) === 4 && subject !== "Mathematics") {
      var class3SubjectDay4 = makeClass3SubjectDay4(subject, ability);
      if (class3SubjectDay4) return class3SubjectDay4;
    }
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===6) return makeClass3MathDay6(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===7) return makeClass3MathDay7(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===8) return makeClass3MathDay8(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===9) return makeClass3MathDay9(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===10) return makeClass3MathDay10(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===5) return makeClass3MathDay5(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===4) return makeClass3MathDay4(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===3) return makeClass3MathDay3(ability);
    if(level==="Class 3" && subject==="Mathematics" && Number(day)===2) return makeClass3MathDay2(ability);
    if(subject==="Mathematics" && Number(day)>=11) return makeMathematicsBulkDraft(level,day,ability);
    level=levels.indexOf(level)>=0?level:"Class 1";
    var pack=(packs[subject]||packs.English);
    var index=Math.max(0,(Math.floor((Number(day)||2)-2))%pack.length);
    var chosen=pack[index];
    var st=stage(level), questions=chosen.questions.map(function(q,i){
      var opts=[q[1]].concat(q[2]).slice(0,4), answer=q[1];
      if(st==="early" && i>1) return {number:i+1,type:"Oral / picture response",prompt:q[0],options:[],answer:answer,why:q[4]};
      return {number:i+1,type:"Multiple choice",prompt:q[0],options:opts,answer:answer,correctOption:q[3],why:q[4]};
    });
    var tasks;
    if(st==="early") tasks=[
      "Teacher reads the short story aloud. Point, say, sign, select, or draw one thing you noticed.",
      "Use pictures or objects to show one answer. The teacher may model the first item.",
      "Tell or show one safe, helpful action connected to the topic."
    ];
    else if(st==="foundation") tasks=[
      "Read or listen to the short passage. Circle or point to important words.",
      "Answer the four questions. You may use the word bank or one worked example.",
      "Tell or write one sentence explaining an answer."
    ];
    else if(st==="middle") tasks=[
      "Read the passage and underline the detail that helps answer each question.",
      "Answer all four questions and show the calculation or evidence where relevant.",
      "Write one sentence explaining how you checked your answer."
    ];
    else tasks=[
      "Read the passage and identify the evidence that supports each answer.",
      "Answer all four questions and justify at least two answers using evidence or working.",
      "Create one related question and provide a correct answer with reasoning."
    ];
    if(ability==="support") tasks.unshift("COPPER: teacher models Question 1; use read-aloud, pictures, a word bank or concrete objects, then try the next question.");
    else if(ability==="developing") tasks.unshift("BRONZE: try independently first; ask for one hint only if needed.");
    else if(ability==="expected") tasks.unshift("SILVER: complete independently and check each answer.");
    else if(ability==="extension") tasks.unshift("GOLD: complete the core work, then create a new example or explain why a tempting wrong answer is incorrect.");
    var key=questions.map(function(q){return {number:q.number,answer:q.answer,explanation:q.why};});
    return {
      title:"Day "+day+" — "+subject+" Daily Worksheet — "+level+" — "+ability,
      level:level,subject:subject,ability:ability,day:Number(day)||2,topic:chosen.topic,
      readingText:chosen.passage,
      instructions:"Original PacEdu practice worksheet. Complete the questions, show working where needed, and ask the teacher to explain unfamiliar words. This is practice, not an official examination.",
      tasks:tasks,
      questions:questions,
      answerKey:key,
      responseLines:st==="early"?2:st==="foundation"?3:st==="middle"?5:7,
      teacherCheck:"Mark from the actual response. Record independent / with support / not yet demonstrated / not observed, then give one specific next step. For ECE, accept suitable oral, signed, picture, object or practical evidence.",
      differentiationNote:"Ability bands change support and challenge, not a learner's worth or permanent identity. Recheck using fresh evidence and teacher judgement.",
      status:"DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING",
      contentCompleteness: Number(day) <= pack.length + 1 ? "AUTHORED_SAMPLE" : "REUSED_SAMPLE_NOT_UNIQUE_DAILY_CONTENT",
      uniqueDailyContentVerified: Number(day) <= pack.length + 1,
      releaseEligible: false,
      sourceNote:"PacEdu original content. Curriculum source mapping pending: link this worksheet to the current Fiji Ministry syllabus strand, outcome/achievement indicator, class, term and teaching week before calling it officially curriculum-aligned. Content completeness is separately labelled; reused sample content is not a unique daily worksheet."
    };
  }
  function englishLevelExpectation(level) {
    var expectations = {
      "ECE": { target:"Listen, take turns, identify a sound or picture, and communicate an idea orally, by gesture or drawing.", output:"Show, say, sign, select or draw one response; writing is optional.", lines:2 },
      "Class 1": { target:"Recognise familiar words and letter-sounds, answer direct questions, and build a clear simple sentence.", output:"Write or dictate one complete sentence with support as needed.", lines:3 },
      "Class 2": { target:"Read a short text, sequence three ideas, use capital letters and full stops, and answer direct questions.", output:"Write 2–3 connected sentences and check sentence beginnings and endings.", lines:4 },
      "Class 3": { target:"Identify the main idea, use context to explain a word, and select a supporting detail.", output:"Write a short paragraph with a main idea and one relevant detail.", lines:5 },
      "Class 4": { target:"Summarise a short text, infer a simple unstated idea, and support an answer with text evidence.", output:"Write a paragraph with a main idea, evidence and a concluding sentence.", lines:6 },
      "Class 5": { target:"Compare information, organise paragraphs, and explain how details support a conclusion.", output:"Write two linked paragraphs and revise vocabulary or sentence structure.", lines:7 },
      "Class 6": { target:"Distinguish fact from opinion, infer meaning, and explain how language choices shape a text.", output:"Write a structured response with a claim, two details and a conclusion.", lines:8 },
      "Class 7": { target:"Compare viewpoints, assess the relevance of evidence, and organise writing for a stated purpose.", output:"Write a developed response that compares two ideas and justifies a conclusion.", lines:9 },
      "Class 8": { target:"Evaluate evidence, analyse purpose and audience, and use cohesive devices in extended writing.", output:"Write a structured multi-paragraph response with evidence and a considered conclusion.", lines:10 },
      "Form 3": { target:"Analyse purpose, audience, viewpoint and supporting details in different text types.", output:"Write a structured analytical paragraph with a claim, evidence and explanation.", lines:10 },
      "Form 4": { target:"Compare how two texts organise ideas, represent viewpoints and use language for effect.", output:"Write a comparative response with a clear thesis and relevant textual evidence.", lines:11 },
      "Form 5": { target:"Interpret complex ideas, evaluate evidence and explain the relationship between language and meaning.", output:"Write an extended response with a defensible interpretation and supporting evidence.", lines:12 },
      "Form 6": { target:"Synthesize information from more than one source and adapt register to purpose and audience.", output:"Write a coherent essay or report, cite supplied sources and acknowledge limitations.", lines:13 },
      "Form 7": { target:"Evaluate competing interpretations, synthesise evidence and qualify a conclusion for a defined audience.", output:"Write a sustained, evidence-based response with a counterpoint and qualified conclusion.", lines:14 }
    };
    return expectations[level] || expectations["Class 1"];
  }

  function makeScheduledEnglishContent(level, ability, theme, focus, weekDay) {
    var st = stage(level);
    var levelExpectation = englishLevelExpectation(level);
    var safeTheme = String(theme || "our learning").replace(/[<>]/g, "").trim() || "our learning";
    var safeFocus = String(focus || "read, discuss and explain").replace(/[<>]/g, "").trim();
    var dayFocus = [
      "Read or listen and identify the main topic",
      "Learn and use important words",
      "Sequence ideas and connect sentences",
      "Answer with a detail or evidence",
      "Review and create an independent response"
    ][Math.max(0, Math.min(4, Number(weekDay) - 1))];
    var passage;
    if (st === "early") {
      passage = "Today we learn about " + safeTheme.toLowerCase() + ". We look, listen, share, and take turns. We can care for our school and help one another. " + dayFocus + ".";
    } else if (st === "foundation") {
      passage = "Our class is learning about " + safeTheme.toLowerCase() + ". We listened to an example, shared one idea, and looked for a useful detail. We used the detail to explain our answer. " + safeFocus + ". Today we will " + dayFocus.toLowerCase() + ".";
    } else if (st === "middle") {
      passage = "During a class activity about " + safeTheme.toLowerCase() + ", learners recorded observations and compared ideas. They used details from the text or activity to explain what they noticed. When two answers differed, they checked the evidence before choosing a conclusion. The class wrote a short explanation and revised one sentence after feedback. " + safeFocus + ". The daily focus is to " + dayFocus.toLowerCase() + ".";
    } else if (st === "upper") {
      passage = "A class inquiry into " + safeTheme.toLowerCase() + " began with a question. Learners gathered relevant information, recorded examples, and compared their first ideas with evidence. Some details supported the original view, while others showed that it needed to be refined. The group discussed how to distinguish an observation from an opinion and wrote a conclusion that matched the evidence. " + safeFocus + ". The daily focus is to " + dayFocus.toLowerCase() + ".";
    } else if (st === "junior") {
      passage = "A student group investigated " + safeTheme.toLowerCase() + " after noticing that people described the issue differently. They compared relevant information, checked which details supported each interpretation, and separated observations from opinions. Their first conclusion was adjusted when one piece of evidence did not support it. The final response explained the reasoning and identified what further information would improve confidence. " + safeFocus + ". The daily focus is to " + dayFocus.toLowerCase() + ".";
    } else {
      passage = "In a study of " + safeTheme.toLowerCase() + ", students considered how a claim was shaped by purpose, audience, and available evidence. They compared supporting details with an alternative interpretation and noted a limitation in the information. Rather than treating one example as proof of a general rule, they qualified their conclusion and identified what additional evidence would be needed. Their final response stated a defensible claim, supported it, and acknowledged uncertainty. " + safeFocus + ". The daily focus is to " + dayFocus.toLowerCase() + ".";
    }

    function question(number, prompt, answer, distractors, explanation, type) {
      return {
        number: number,
        type: type || "Multiple choice",
        prompt: prompt,
        options: distractors && distractors.length ? [answer].concat(distractors).slice(0, 4) : [],
        answer: answer,
        correctOption: 0,
        why: explanation
      };
    }
    var questions;
    if (st === "early") {
      questions = [
        question(1, "Point to, say, sign, or select the topic of today's learning.", safeTheme, [], "Accept an accessible response that identifies the topic.", "Oral / picture response"),
        question(2, "What should learners do when another person is speaking?", "Listen and take turns", ["Shout over the speaker", "Walk away without listening", "Hide the learning materials"], "The passage says learners listen, share and take turns."),
        question(3, "Name or show one helpful action from the passage.", "Care for our school and help one another", ["Damage shared things", "Ignore everyone", "Touch unsafe objects"], "The passage describes caring for school and helping one another."),
        question(4, "Show, draw, sign, or tell one detail you noticed.", "Any relevant detail from the passage", [], "Accept a relevant detail; teacher records the response mode.", "Oral / picture response")
      ];
    } else if (st === "foundation") {
      questions = [
        question(1, "What is the class learning about?", safeTheme, ["A sports score", "A shopping bill", "A weather forecast"], "The first sentence names the learning topic."),
        question(2, "What did the learners do before explaining an answer?", "Shared an idea and looked for a detail", ["Copied without reading", "Ignored the example", "Changed the subject"], "The passage says they shared an idea and looked for a detail."),
        question(3, "Why did they use a detail?", "To explain their answer", ["To decorate the page", "To avoid the task", "To hide a mistake"], "The passage links the detail to explaining an answer."),
        question(4, "Write or dictate one clear sentence about the topic.", "Answers vary; sentence relates to the topic", [], "Teacher checks meaning, a clear sentence, and appropriate support.", "Short answer")
      ];
    } else if (st === "middle") {
      questions = [
        question(1, "What is the main idea of the passage?", "Learners use details and evidence to explain ideas about " + safeTheme.toLowerCase(), ["Learners should guess without checking", "The passage is only about sport", "Feedback should never change writing"], "The passage repeatedly describes using details, checking evidence and revising."),
        question(2, "What did the class do when answers differed?", "Checked the evidence before choosing a conclusion", ["Chose the longest answer", "Stopped listening", "Ignored all details"], "This action is stated directly in the passage."),
        question(3, "Why did the class revise a sentence?", "To improve it after feedback", ["To remove all evidence", "To make it harder to read", "To avoid the topic"], "The final sentence says they revised after feedback."),
        question(4, "Write 4–6 connected sentences explaining the topic and one supporting detail.", "Answers vary; include a relevant idea and supporting detail", [], "Teacher checks connection between the idea and its supporting detail.", "Short writing")
      ];
    } else if (st === "upper") {
      questions = [
        question(1, "Why did learners compare their first ideas with evidence?", "To decide whether their ideas needed refining", ["To prove the first idea must be right", "To avoid recording information", "To replace evidence with opinion"], "The passage says some details showed the original view needed refinement."),
        question(2, "Which statement best distinguishes observation from opinion?", "An observation records what was noticed; an opinion expresses a view", ["They always mean the same thing", "An opinion is automatically evidence", "An observation never needs recording"], "The group discussed distinguishing observations from opinions."),
        question(3, "What made the conclusion stronger?", "It matched the evidence", ["It was chosen before checking", "It ignored different details", "It was the longest sentence"], "The passage says the conclusion matched the evidence."),
        question(4, "Write a paragraph with a claim, evidence and conclusion about the topic.", "Answers vary; claim is supported by relevant evidence", [], "Teacher checks the claim-evidence link and the conclusion.", "Extended writing")
      ];
    } else if (st === "junior") {
      questions = [
        question(1, "Why did the group compare different descriptions of the issue?", "People described the issue differently", ["There was no question to investigate", "The group refused to read", "All information was identical"], "The opening sentence gives the reason for comparing descriptions."),
        question(2, "What caused the group to adjust its first conclusion?", "A piece of evidence did not support it", ["The conclusion was too short", "The group wanted no evidence", "The topic changed to sport"], "The passage states that one piece of evidence did not support the first conclusion."),
        question(3, "What further information would be useful?", "Reliable additional evidence relevant to the issue", ["An unrelated rumour", "A claim with no source", "A repeated guess"], "Further relevant information would improve confidence."),
        question(4, "Write a structured paragraph using a claim, evidence and explanation; note one information gap.", "Answers vary; include a defensible claim, relevant evidence and a limitation", [], "Teacher checks reasoning and whether the limitation follows from the passage.", "Extended writing")
      ];
    } else {
      questions = [
        question(1, "What makes the final response defensible?", "It states a claim, supports it with evidence and acknowledges uncertainty", ["It treats one example as universal proof", "It ignores alternative interpretations", "It makes a claim without reasons"], "The passage describes a qualified claim supported by evidence."),
        question(2, "Why should a limitation in the information be identified?", "It shows what the evidence cannot establish", ["It guarantees the claim is false", "It removes the need for sources", "It proves every view is equal"], "A limitation clarifies the strength and reach of a conclusion."),
        question(3, "What is a sound response to an alternative interpretation?", "Compare its evidence and explain the reasoning", ["Dismiss it without checking", "Repeat the claim louder", "Assume it is always wrong"], "The passage says students compared supporting details with an alternative interpretation."),
        question(4, "Write a reasoned response to the topic, using a claim, evidence, counterpoint and qualified conclusion.", "Answers vary; reasoning should be evidence-based and acknowledge a relevant counterpoint", [], "Teacher reviews argument quality, evidence, register and acknowledgement of uncertainty.", "Extended writing")
      ];
    }

    var tasks;
    if (st === "early") tasks = [
      "Listen to the passage. Point, say, sign, select, or draw one idea.",
      "Match a picture or object to a word connected to the topic.",
      "Retell or show one thing you noticed."
    ];
    else if (st === "foundation") tasks = [
      "Read or listen to the passage. Point to the sentence that names the topic.",
      "Answer the direct questions and use a word from the passage.",
      "Write, dictate, or select one clear sentence about the topic."
    ];
    else if (st === "middle") tasks = [
      "Read the passage and underline or identify a detail that supports the main idea.",
      "Answer the questions and explain how one detail supports your answer.",
      "Write a short paragraph and revise one sentence after feedback."
    ];
    else if (st === "upper") tasks = [
      "Read the passage and identify the main idea, evidence and one distinction between observation and opinion.",
      "Answer the questions using relevant details from the passage.",
      "Write a conclusion that matches the evidence and explain one revision."
    ];
    else if (st === "junior") tasks = [
      "Annotate the passage for the issue, viewpoints, evidence and information gap.",
      "Answer the questions and cite a detail that supports your interpretation.",
      "Write a structured response with claim, evidence, explanation and a limitation."
    ];
    else tasks = [
      "Analyse the claim, purpose, audience, evidence and limitation in the passage.",
      "Answer the questions and compare the evidence with an alternative interpretation.",
      "Write a reasoned response with claim, evidence, counterpoint and qualified conclusion."
    ];
    var bandPrefix = {
      support: "COPPER: teacher models Question 1; use read-aloud, pictures, a word bank or a sentence frame.",
      developing: "BRONZE: try independently first; ask for one hint or word bank if needed.",
      expected: "SILVER: complete independently where possible and check each answer against the text.",
      extension: "GOLD: complete the core work, then create a related question or justify an alternative interpretation."
    }[ability] || "BRONZE: try independently first.";
    tasks.push("Class-level target: " + levelExpectation.target, levelExpectation.output);
    tasks.unshift(bandPrefix);
    return {
      topic: safeTheme + " — " + dayFocus,
      readingText: passage + "\n\nClass-level practice target: " + levelExpectation.target,
      questions: questions,
      answerKey: questions.map(function (q) { return {number:q.number,answer:q.answer,explanation:q.why}; }),
      tasks: tasks,
      instructions: "Original PacEdu English practice. Read, listen, or use an accessible response mode. This is practice, not an official examination.",
      responseLines: levelExpectation.lines,
      teacherCheck: "Check the learner's actual response and record independent / with support / not yet demonstrated / not observed. Auto-mark selected-choice items only; review constructed responses using teacher judgement.",
      teacherReview: "The scheduled theme and focus are planning suggestions. Confirm the current Fiji syllabus and exact achievement indicator before formal assignment.",
      differentiationNote: "Use the selected ability band to adjust scaffolding and challenge; bands are flexible and not permanent labels.",
      sourceNote: "Original PacEdu practice content; official Fiji syllabus outcome mapping pending.",
      status: "DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING"
    };
  }

  function makeDailyLesson(level, subject, ability, termLabel, week, day, worksheet, weeklyTopic, suggestedFocus) {
    var dayFocus = [
      "notice and identify the key idea",
      "follow a model and explain the example",
      "practise the skill with support as needed",
      "apply the skill to a new example",
      "review the skill and explain what the evidence shows"
    ][Math.max(0, Math.min(4, Number(day) - 1))];
    var topicLabel = String(weeklyTopic || (termLabel + " Week " + week)).replace(/\s+/g, " ").trim();
    var concept = topicLabel + " — " + subject + ": " + dayFocus + " (" + String(worksheet.topic || suggestedFocus || "daily practice") + ")";
    var stageName = stage(level);
    var levelObjectives = {
      "ECE":"Explore with play, pictures, objects, movement and one guided response.",
      "Class 1":"Identify the main idea or skill using a familiar example and a short response.",
      "Class 2":"Describe and sequence two or three parts of the example, then check the response.",
      "Class 3":"Classify information or steps and give one reason for the choice.",
      "Class 4":"Explain the concept with an example and one supporting detail or worked step.",
      "Class 5":"Compare two examples and justify a choice with relevant evidence or working.",
      "Class 6":"Explain a relationship, pattern or cause using subject vocabulary and evidence.",
      "Class 7":"Compare methods or viewpoints and explain which evidence supports the conclusion.",
      "Class 8":"Evaluate evidence or methods, identify a limitation, and explain a considered conclusion.",
      "Form 3":"Apply the concept to an unfamiliar example and explain the relationship using subject vocabulary.",
      "Form 4":"Compare two models, texts, methods or perspectives and justify the stronger explanation.",
      "Form 5":"Interpret complex examples, evaluate evidence and explain a limitation or alternative.",
      "Form 6":"Synthesize information or methods, state assumptions and support a structured conclusion.",
      "Form 7":"Evaluate competing explanations, qualify a conclusion and justify it with evidence and limitations."
    };
    var classLevelObjective = levelObjectives[level] || levelObjectives["Class 1"];
    var learnerAction = stageName === "early"
      ? "Look, listen, point, match, move, speak, sign, draw or select an answer."
      : stageName === "foundation"
        ? "Look at the example, read or listen to the short text, then answer with words, pictures or a sentence."
        : stageName === "middle"
          ? "Read or inspect the example, identify the important detail, solve the task and explain one choice."
          : "Examine the example, identify evidence or working, justify a conclusion and apply the concept to a new case.";
    var exampleText = worksheet.readingText || worksheet.passage || worksheet.topic || concept;
    var firstQuestion = worksheet.questions && worksheet.questions[0];
    var firstAnswer = worksheet.answerKey && worksheet.answerKey[0];
    var workedExample = firstQuestion
      ? firstQuestion.prompt + (firstAnswer ? " Model answer: " + firstAnswer.answer + ". " + (firstAnswer.explanation || "") : "")
      : "Teacher demonstrates one safe, accurate example of " + concept + " and explains the steps.";
    var narration = "Welcome. Today we are learning " + concept + " in " + subject + ". "
      + "Step 1. Look at the example on screen. " + exampleText + " "
      + "Step 2. Read the key idea and listen to the example. "
      + "Step 3. Watch the teacher model one answer: " + workedExample + " "
      + "Step 4. Try the activity yourself. " + learnerAction + " "
      + "Step 5. Check your work, explain your thinking, and ask your teacher for help if needed.";
    return {
      title: subject + " — " + level + " — " + termLabel + ", Week " + week + ", Day " + day,
      learningConcept: concept,
      learningIntention: "We are learning to " + dayFocus + " through " + String(worksheet.topic || subject + " example") + ".",
      classLevelObjective: classLevelObjective,
      successCriteria: [
        "I can identify or demonstrate the main idea or skill in the example.",
        "I can try the activity using an accessible response method.",
        "I can show evidence, working or an explanation that matches my class task."
      ],
      workedExample: workedExample,
      steps: [
        {step:1, mode:"SEE / VIDEO FRAME", onScreen:"Show a clear picture, object, diagram or short subject demonstration connected to: " + concept + ".", learnerAction:"Look closely and notice one important detail.", narration:"Step 1. Look at the example. What do you notice?"},
        {step:2, mode:"READ", onScreen:"Display the learning intention, key words and example text: " + exampleText, learnerAction:"Read the text or follow along while it is read aloud.", narration:"Step 2. Read the key idea and example. Pause when you meet an unfamiliar word."},
        {step:3, mode:"HEAR / AUDIO", onScreen:"Highlight each key word as the narrator reads the worked example.", learnerAction:"Listen once, then replay or read the transcript at your own pace.", narration:"Step 3. Listen to the worked example: " + workedExample},
        {step:4, mode:"TRY", onScreen:"Show the activity question and a step-by-step model; then remove the model for the learner's attempt.", learnerAction:learnerAction, narration:"Step 4. Now try the activity yourself. You may speak, write, point, draw, use objects, or use another response method agreed with your teacher."},
        {step:5, mode:"CHECK / REFLECT", onScreen:"Show the success criteria and invite the learner to explain or demonstrate one answer.", learnerAction:"Check your work and identify one thing you understand or want help with.", narration:"Step 5. Check your answer. Explain how you know, then ask for feedback if you need it."}
      ],
      videoStoryboard: {format:"5-frame storyboard for a short lesson video; not a rendered video file", frames:5, captions:"Use each step's onScreen text as the on-screen caption; display key words and the example while narration plays."},
      audioNarration: {status:"SCRIPT_READY_FOR_PACEDU_NARRATOR", language:"Use the learner's school-approved language and voice setting.", transcript:narration},
      learnerText: {status:"TEXT_READY", passage:exampleText, workedExample:workedExample, instructions:learnerAction},
      curriculumAlignment: {
        country:"Fiji", level:level, subject:subject, term:termLabel, week:week, day:day,
        draftConcept:concept, suggestedFocus:suggestedFocus || concept,
        officialSyllabusTitle:null, officialSyllabusVersion:null, strand:null,
        achievementIndicator:null, officialReference:null, reviewedBy:null, reviewedOn:null,
        verificationStatus:"NOT_YET_MAPPED",
        rule:"Do not invent an official achievement indicator. A qualified teacher must enter the exact current authorized syllabus reference before this lesson can be labelled curriculum-aligned."
      },
      abilityBand:ability,
      accessibility:"Provide captions/transcript, adjustable text size, pause/replay controls in the player, and alternatives to sound or video such as text, pictures, objects and teacher read-aloud."
    };
  }

  function getCurriculumWorksheet(options) {
    options = options || {};
    var block = String(options.term || "T1").toUpperCase();
    var week = Math.max(1, Number(options.week) || 1);
    var day = Math.max(1, Math.min(5, Number(options.day) || 1));
    var blockMap = {
      T1: { label: "Term 1", weeks: 9 },
      T2: { label: "Term 2", weeks: 9 },
      T3: { label: "Term 3", weeks: 5 },
      ASSESSMENT: { label: "Assessment window", weeks: 1 },
      INTERVENTION: { label: "Intervention", weeks: 5 },
      REVISION: { label: "Revision", weeks: 2 },
      EXAMS: { label: "School-approved examination period", weeks: 2 }
    };
    var selected = blockMap[block];
    if (!selected || week > selected.weeks) {
      return { status: "NOT_FOUND", message: "Choose a valid term, week and learning block." };
    }
    var curriculumMap = global.PacEduFijiCurriculumActivities;
    var distribution = curriculumMap && curriculumMap.weeklyDistribution;
    var curriculumWeek = distribution && distribution.filter(function (item) {
      return String(item.term).toUpperCase() === block && Number(item.week) === week;
    })[0] || null;
    var level = levels.indexOf(options.level) >= 0 ? options.level : "Class 1";
    if (!Object.prototype.hasOwnProperty.call(packs, options.subject)) {
      return { status: "NOT_FOUND", message: "No worksheet bank exists for this exact subject yet. Do not substitute another subject." };
    }
    var subject = options.subject;
    var ability = ["support", "developing", "expected", "extension"].indexOf(options.ability) >= 0 ? options.ability : "developing";
    // Day 1 is reserved by the existing registration flow for baseline identification.
    // This API is for subsequent scheduled teaching worksheets, so the selected daily
    // worksheet remains separate and never overwrites that diagnostic.
    // Map the three teaching terms onto one continuous 115-day school year.
    // Day 1 is the baseline assessment; the remaining slots are Days 2–115.
    var termOffset = block === "T2" ? 45 : block === "T3" ? 90 : 0;
    var scheduledDay = 1 + termOffset + ((week - 1) * 5) + (day - 1);
    if (scheduledDay === 1) {
      return { status: "NOT_FOUND", message: "Day 1 is the subject-specific baseline assessment. Use the existing Day 1 assessment flow; daily practice begins on Day 2." };
    }
    var worksheet = make(level, subject, scheduledDay, ability);
    if (subject === "Mathematics") worksheet.status = "PENDING_TEACHER_REVIEW";
    if (subject === "English") {
      var scheduledEnglish = makeScheduledEnglishContent(
        level, ability,
        curriculumWeek ? curriculumWeek.topic : selected.label + " Week " + week,
        curriculumWeek ? curriculumWeek.focus : "Use the current school-approved scheme of work.",
        day
      );
      Object.keys(scheduledEnglish).forEach(function (key) { worksheet[key] = scheduledEnglish[key]; });
    }
    worksheet.dailyLesson = makeDailyLesson(
      level, subject, ability, selected.label, week, day, worksheet,
      curriculumWeek ? curriculumWeek.topic : selected.label + " Week " + week,
      curriculumWeek ? curriculumWeek.focus : selected.label + " Week " + week + " " + subject + " concept practice"
    );
    var indicatorEngine = global.PacificEducationAchievementDistributionEngine;
    var classReference = String(options.classReference || "").trim();
    var indicatorTerm = String(options.curriculumTerm || options.term || "").trim();
    if (classReference && indicatorEngine && typeof indicatorEngine.buildDailyIndicatorPlan === "function") {
      try {
        var indicatorResult = indicatorEngine.buildDailyIndicatorPlan({
          classId: classReference, level: level, subjectId: subject,
          term: indicatorTerm, dayNumber: Math.max(1, Number(options.dayNumber) || (2 + ((week - 1) * 5) + (day - 1)))
        });
        var assignment = indicatorResult && indicatorResult.assignment;
        if (assignment && assignment.indicatorId &&
            String(assignment.classId || "") === classReference &&
            String(assignment.level || "") === level &&
            String(assignment.subjectId || "") === subject &&
            String(assignment.term || "") === indicatorTerm) {
          worksheet.dailyLesson.curriculumAlignment.candidateIndicator = {
            id: String(assignment.indicatorId),
            text: String(assignment.indicatorText || ""),
            strand: String(assignment.strand || ""),
            sourceStatus: String(assignment.sourceStatus || "unverified"),
            productionEligible: assignment.productionEligible === true,
            status: "PENDING_TEACHER_REVIEW"
          };
          worksheet.dailyLesson.curriculumAlignment.rule += " A matching class-specific indicator candidate is attached for teacher review only; it is not treated as verified by this generator.";
        }
      } catch (indicatorError) {
        /* Missing or unavailable indicator services must not break daily lessons. */
      }
    }
    worksheet.status = "DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING";
    var candidateSource = null;
    if (level === "Class 1" && block === "T1" && week === 1) {
      candidateSource = {
        title: "Year 1 English — Language, Literacy and Communication",
        issuingBody: "Curriculum Development Unit, Ministry of Education, Heritage and Arts, Fiji (as stated in the resource)",
        statedVersion: "2013; revised 2019; reprinted 2020 (verify against current authorized copy)",
        reference: "Unit 1, \"Who am I?\" (resource p. 5); S/s and A/a activities (resource pp. 6–7)",
        url: "https://fliphtml5.com/gjgbb/miwv/Year_1_English_-_Language%2C_Literacy_and_Communication/",
        authorityStatus: "THIRD_PARTY_HOSTED_COPY_REQUIRES_AUTHORIZED_SOURCE_CHECK"
      };
      worksheet.sourceNote = "Original PacEdu English practice; candidate reference: Year 1 English — Language, Literacy and Communication, Unit 1 (resource p. 5), S/s and A/a (pp. 6–7). Copy located on a third-party host; compare with the current authorized school/FEMIS/Ministry copy. Official outcome mapping remains pending.";
    }
    worksheet.curriculumSchedule = {
      country: "Fiji",
      term: selected.label,
      termId: block,
      week: week,
      day: day,
      teachingTheme: curriculumWeek ? curriculumWeek.topic : selected.label + " Week " + week,
      suggestedFocus: curriculumWeek ? curriculumWeek.focus : "Use the current school-approved scheme of work.",
      candidateSource: candidateSource,
      syllabusTitle: null,
      syllabusVersion: null,
      strand: null,
      achievementIndicator: null,
      pageOrSection: null,
      reviewer: null,
      reviewDate: null,
      verificationStatus: "NOT_YET_MAPPED"
    };
    if (subject === "Mathematics") worksheet.status = "PENDING_TEACHER_REVIEW";
    worksheet.curriculumNote = candidateSource
      ? "Candidate source reference is supplied for teacher comparison only. The copy is hosted off the Ministry domain; confirm the current authorized resource, exact syllabus outcome/indicator, page and weekly placement. Do not mark curriculum-verified until reviewed."
      : "The weekly theme is a planning framework, not proof of official syllabus alignment. A teacher must verify the current Fiji Ministry syllabus, exact strand and achievement indicator before assigning this as curriculum-verified.";
    if (!options.skipTermPlan && global.PacEduTermLearningPlan) {
      worksheet.termLearningPlan = global.PacEduTermLearningPlan.getTermPlan({level:level,subject:subject,term:block,ability:ability});
      worksheet.revisionPaper = global.PacEduTermLearningPlan.getRevisionPaper({level:level,subject:subject,term:block,ability:ability});
      if (global.PacEduPracticeExamPaper && typeof global.PacEduPracticeExamPaper.getPaper === "function") {
        worksheet.practiceExamPaper = global.PacEduPracticeExamPaper.getPaper({level:level,subject:subject,term:block,ability:ability});
      }
    }
    return worksheet;
  }
  function install() {
    var lib=global.PacificEducationEnglishWorksheetLibrary;
    if(!lib||typeof lib.getWorksheet!=="function"||lib.dailyContentEnhanced) return false;
    var original=lib.getWorksheet;
    var enhanced={};
    Object.keys(lib).forEach(function(k){enhanced[k]=lib[k];});
    enhanced.getWorksheet=function(level,ability,day,subject) {
      if(Number(day)===1) return original(level,ability,day,subject);
      var real=make(level,subject||"English",day,ability||"developing");
      return real;
    };
    enhanced.getDailyContentWorksheet=make;
    enhanced.dailyContentEnhanced=true;
    global.PacificEducationEnglishWorksheetLibrary=Object.freeze(enhanced);
    return true;
  }
  if(!install() && global.document) {
    var attempts=0;
    var timer=global.setInterval(function(){attempts+=1;if(install()||attempts>=40)global.clearInterval(timer);},100);
  }
  global.PacEduDailyWorksheetContent=Object.freeze({
    levels:levels.slice(),
    subjects:dailyBankSubjects.slice(),
    getWorksheet:function(level,subject,day,ability){
      var worksheet=make(level,subject,day,ability);
      if(worksheet && worksheet.status!=="NOT_FOUND" && !(worksheet.sourceNote||"").includes("source mapping pending")) {
        worksheet.sourceNote=(worksheet.sourceNote?worksheet.sourceNote+" ":"")+"source mapping pending: current Fiji Ministry syllabus, edition/page and exact achievement indicator must be verified before official alignment or release.";
      }
      return worksheet;
    },
    getCurriculumWorksheet:getCurriculumWorksheet,
    hasAnswerKey:function(level,subject,day,ability){var w=make(level,subject,day,ability);return w.questions.length===4&&w.answerKey.length===4&&w.answerKey.every(function(a){return !!a.answer&&!!a.explanation;});}
  });
})(window);
