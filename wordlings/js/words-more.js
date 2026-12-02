/* More words for every place. Each place keeps its first words (words.js) and gets many more here, from easy to hard:
   - words in a group (cat) bring look-alike wrong answers, so she has to tell a lion from a tiger;
   - ask(word, 'a question', ...) makes a word a little riddle ("Which animal says moo?"). A riddle must have ONE answer in its place;
   - actions and feelings are always asked as a question ("Who is running?"). */
(function (global) {
  'use strict';

  const W = global.Words.tools;
  const { n, the, some, col, num, ask, shape, act, feel, g } = W;

  /* ===== Outside: animals, nature, things we do ===== */
  W.extend('forest', [
    ...g('animals',
      ask(n('lion', 'אַרְיֵה', '🦁'), 'Which animal is called the king of the jungle?'),
      ask(n('tiger', 'נָמֵר', '🐯'), 'Which big cat has orange fur and black stripes?'),
      ask(n('bear', 'דֹּב', '🐻'), 'Which big furry animal sleeps all winter and loves honey?'),
      ask(n('panda', 'פַּנְדָּה', '🐼'), 'Which black and white animal eats bamboo?'),
      ask(n('koala', 'קוֹאָלָה', '🐨'), 'Which sleepy animal lives in a tree and eats leaves all day?'),
      ask(n('monkey', 'קוֹף', '🐵'), 'Which animal loves bananas and swings in the trees?'),
      ask(n('elephant', 'פִּיל', '🐘'), 'Which animal has a very long trunk and big ears?'),
      ask(n('giraffe', "גִּ'ירָפָה", '🦒'), 'Which animal has a very, very long neck?'),
      ask(n('zebra', 'זֶבְּרָה', '🦓'), 'Which animal looks like a horse with black and white stripes?'),
      ask(n('camel', 'גָּמָל', '🐫'), 'Which animal lives in the desert and has a hump on its back?'),
      ask(n('kangaroo', 'קַנְגּוּרוּ', '🦘'), 'Which animal hops and carries its baby in a pocket?'),
      ask(n('pig', 'חֲזִיר', '🐷'), 'Which farm animal says oink?'),
      ask(n('sheep', 'כִּבְשָׂה', '🐑'), 'Which farm animal gives us wool?'),
      ask(n('goat', 'עֵז', '🐐'), 'Which farm animal has horns and a little beard?'),
      ask(n('chicken', 'תַּרְנְגֹלֶת', '🐔'), 'Which farm animal says cluck?'),
      ask(n('mouse', 'עַכְבָּר', '🐭'), 'Which tiny animal loves cheese?'),
      ask(n('squirrel', 'סְנָאִי', '🐿️'), 'Which animal collects nuts and has a fluffy tail?'),
      ask(n('fox', 'שׁוּעָל', '🦊'), 'Which orange animal has a bushy tail and is very clever?'),
      ask(n('wolf', 'זְאֵב', '🐺'), 'Which wild animal howls at the moon?'),
      ask(n('deer', 'אַיָּל', '🦌'), 'Which animal has big antlers on its head?'),
      ask(n('owl', 'יַנְשׁוּף', '🦉'), 'Which bird says hoot and is awake at night?'),
      ask(n('parrot', 'תּוּכִּי', '🦜'), 'Which colourful bird can talk like us?'),
      ask(n('penguin', 'פִּינְגְּוִין', '🐧'), 'Which black and white bird cannot fly and lives in the cold?'),
      ask(n('eagle', 'נֶשֶׁר', '🦅'), 'Which big strong bird flies very, very high?'),
      ask(n('turtle', 'צָב', '🐢'), 'Which green animal has a big hard shell and lives for many years?'),
      ask(n('crocodile', 'תַּנִּין', '🐊'), 'Which animal has a long mouth with sharp teeth and lives in the river?'),
      ask(n('snail', 'חִלָּזוֹן', '🐌'), 'Which tiny animal has a little shell and leaves a slimy trail?'),
      ask(n('spider', 'עַכָּבִישׁ', '🕷️'), 'Which animal has eight legs and makes a web?'),
      ask(n('ant', 'נְמָלָה', '🐜'), 'Which tiny animal walks in a long line and carries crumbs?'),
      ask(n('ladybug', 'פָּרַת מֹשֶׁה רַבֵּנוּ', '🐞'), 'Which little red insect has black spots?'),
      ask(n('shark', 'כָּרִישׁ', '🦈'), 'Which fish in the sea has a big fin and very sharp teeth?'),
      ask(n('whale', 'לְוְיָתָן', '🐳'), 'Which is the biggest animal in the sea?'),
      ask(n('dolphin', 'דּוֹלְפִין', '🐬'), 'Which friendly animal jumps and plays in the waves?'),
      ask(n('octopus', 'תְּמָנוּן', '🐙'), 'Which sea animal has eight long arms?'),
      ask(n('crab', 'סַרְטָן', '🦀'), 'Which animal walks sideways and has two big claws?'),
    ),
    ...g('nature',
      ask(n('mountain', 'הַר', '⛰️'), 'What is a very, very high hill with snow on top?'),
      ask(the('beach', 'חוֹף', '🏖️'), 'Where do we play in the sand next to the sea?'),
      ask(n('island', 'אִי', '🏝️', 'an island'), 'What is a piece of land with water all around it?'),
      ask(n('volcano', 'הַר גַּעַשׁ', '🌋'), 'What explodes with hot, red lava?'),
      ask(n('rainbow', 'קֶשֶׁת בֶּעָנָן', '🌈'), 'What has many colours and comes after the rain?'),
      ask(the('snow', 'שֶׁלֶג', '❄️'), 'What is white and cold and falls in winter?'),
      ask(the('wind', 'רוּחַ', '💨'), 'What blows the leaves, but we cannot see it?'),
      ask(the('lightning', 'בָּרָק', '⚡'), 'What flashes in the sky before the thunder?'),
      ask(n('wave', 'גַּל', '🌊'), 'What moves up and down in the sea?'),
      ask(n('leaf', 'עָלֶה', '🍃'), 'What grows on a tree and falls down in autumn?'),
      ask(n('cactus', 'צַבָּר', '🌵'), 'Which plant lives in the desert and has spikes?'),
      ask(n('palm tree', 'דֶּקֶל', '🌴'), 'Which tree grows on the beach and has coconuts?'),
      ask(n('rose', 'וֶרֶד', '🌹'), 'Which red flower has thorns?'),
      ask(n('sunflower', 'חַמָּנִית', '🌻'), 'Which big yellow flower turns to the sun?'),
      n('tulip', 'צִבְעוֹנִי', '🌷'),
      ask(the('Earth', 'כַּדּוּר הָאָרֶץ', '🌍'), 'Which round planet do we live on?'),
      ask(the('fire', 'אֵשׁ', '🔥'), 'What is hot and red and burns?'),
    ),
    ...g('things we do',
      act('run', 'לָרוּץ', '🏃', 'Who is running very fast?'),
      act('walk', 'לָלֶכֶת', '🚶', 'Who is walking slowly?'),
      act('jump', 'לִקְפֹּץ', '🤸', 'Who is jumping high?'),
      act('swim', 'לִשְׂחוֹת', '🏊', 'Who is swimming in the water?'),
      act('dance', 'לִרְקֹד', '💃', 'Who is dancing to the music?'),
      act('sleep', 'לִישׁוֹן', '🛌', 'Who is sleeping in bed?'),
      act('climb', 'לְטַפֵּס', '🧗', 'Who is climbing the wall?'),
      act('ride', 'לִרְכֹּב', '🚴', 'Who is riding a bike?'),
      act('ski', 'לְגַלֵּשׁ בַּשֶּׁלֶג', '⛷️', 'Who is skiing on the snow?'),
      act('surf', 'לְגַלֵּשׁ עַל גַּלִּים', '🏄', 'Who is surfing on the waves?'),
      act('clap', 'לִמְחֹא כַּפַּיִם', '👏', 'Who is clapping hands?'),
      act('wave hello', 'לְנַפְנֵף לְשָׁלוֹם', '👋', 'Who is waving hello?'),
      act('sing', 'לָשִׁיר', '🎤', 'Who is singing a song?'),
    ),
  ]);
  W.group('forest', 'animals', ['bird', 'fish', 'frog', 'butterfly', 'bee', 'rabbit', 'cat', 'dog', 'cow', 'duck', 'horse', 'snake']);
  W.group('forest', 'plants', ['tree', 'flower', 'mushroom']);
  W.group('forest', 'sky', ['sun', 'moon', 'star', 'cloud', 'rain']);
  W.clue('forest', 'cow', 'Which animal says moo and gives us milk?');
  W.clue('forest', 'duck', 'Which animal says quack and loves the water?');
  W.clue('forest', 'cat', 'Which animal says meow?');
  W.clue('forest', 'dog', 'Which animal says woof and wags its tail?');
  W.clue('forest', 'horse', 'Which animal can we ride, and says neigh?');
  W.clue('forest', 'frog', 'Which animal jumps and says ribbit?');
  W.clue('forest', 'bee', 'Which little insect makes honey?');
  W.clue('forest', 'butterfly', 'Which insect has colourful wings and was a caterpillar?');
  W.clue('forest', 'rabbit', 'Which animal has long ears and loves carrots?');
  W.clue('forest', 'snake', 'Which animal has no legs and slithers on the ground?');
  W.clue('forest', 'sun', 'What do we see in the sky in the daytime that makes us warm?');
  W.clue('forest', 'moon', 'What big, round light do we see in the sky at night?');
  W.clue('forest', 'star', 'What are the tiny lights that twinkle in the night sky?');
  W.clue('forest', 'cloud', 'What is white and fluffy and floats in the sky?');
  W.clue('forest', 'rain', 'What falls from the clouds and makes us wet?');
  W.prompts('forest',
    (w) => `Show me ${w.say}!`,
    (w) => `Which one is ${w.say}?`,
    (w) => `Where can I see ${w.say}?`,
    (w) => `Tap ${w.say}, please.`);

  /* ===== The Hospital: the body, getting better, and feelings ===== */
  W.extend('hospital', [
    ...g('body',
      the('ear', 'אֹזֶן', '👂'), the('leg', 'רֶגֶל', '🦵'), the('arm', 'זְרוֹעַ', '💪'), the('tongue', 'לָשׁוֹן', '👅'),
      the('finger', 'אֶצְבַּע', '☝️'), the('skull', 'גֻּלְגֹּלֶת', '💀'),
    ),
    ...g('hospital things',
      ask(n('syringe', 'מַזְרֵק', '💉'), 'What does the doctor use to give us a shot?'),
      ask(n('mask', 'מַסֵּכָה', '😷'), 'What do we wear on our face when we are sick, so that others do not catch it?'),
      ask(n('wheelchair', 'כִּסֵּא גַּלְגַּלִּים', '♿'), 'What helps a person who cannot walk to move around?'),
      ask(the('hospital', 'בֵּית חוֹלִים', '🏥'), 'Where do sick people go to get better?'),
    ),
    ...g('feelings',
      feel('happy', 'שָׂמֵחַ', '😀', 'Who is happy?', 'Who got a big present and is smiling?'),
      feel('sad', 'עָצוּב', '😢', 'Who is sad?', 'Who is crying because he lost his toy?'),
      feel('angry', 'כּוֹעֵס', '😠', 'Who is very angry?'),
      feel('scared', 'מְפֻחָד', '😨', 'Who is scared of the dark?'),
      feel('tired', 'עָיֵף', '😴', 'Who is tired and needs to sleep?'),
      feel('sick', 'חוֹלֶה', '🤒', 'Who has a fever and needs the doctor?'),
      feel('surprised', 'מֻפְתָּע', '😲', 'Who just saw a big surprise?'),
      feel('cold', 'קַר לוֹ', '🥶', 'Who is freezing in the snow?'),
      feel('hot', 'חַם לוֹ', '🥵', 'Who is very hot in the summer?'),
    ),
  ]);
  W.group('hospital', 'body', ['heart', 'tooth', 'bone', 'eye', 'nose', 'mouth', 'hand', 'foot', 'brain']);
  W.group('hospital', 'hospital things', ['doctor', 'nurse', 'bandage', 'medicine', 'thermometer', 'stethoscope', 'ambulance']);
  W.clue('hospital', 'heart', 'What beats inside our chest?');
  W.clue('hospital', 'brain', 'What do we think with?');
  W.clue('hospital', 'tooth', 'What do we brush every morning?');
  W.clue('hospital', 'bone', 'What do dogs love to chew on?');
  W.clue('hospital', 'eye', 'What do we see with?');
  W.clue('hospital', 'nose', 'What do we smell with?');
  W.clue('hospital', 'mouth', 'What do we eat with?');
  W.clue('hospital', 'ear', 'What do we hear with?');
  W.clue('hospital', 'tongue', 'What do we taste with?');
  W.clue('hospital', 'arm', 'What connects the shoulder to the hand?');
  W.clue('hospital', 'leg', 'What connects the hip to the foot?');
  W.clue('hospital', 'finger', 'We have ten of these on our hands.');
  W.clue('hospital', 'skull', 'What is the hard bone that protects our brain?');
  W.clue('hospital', 'doctor', 'Who wears a white coat and tells us what medicine to take?');
  W.clue('hospital', 'bandage', 'What do we put on a cut?');
  W.clue('hospital', 'medicine', 'What do we swallow when we are sick?');
  W.clue('hospital', 'thermometer', 'What do we use to check if we have a fever?');
  W.clue('hospital', 'stethoscope', 'What does the doctor use to listen to our heart?');
  W.clue('hospital', 'ambulance', 'Which car has a loud siren and takes people to the hospital?');
  W.prompts('hospital',
    (w) => `Please bring me ${w.say}.`,
    (w) => `Where is ${w.say}? It is important!`,
    (w) => `Tap ${w.say}, please.`);

  /* ===== The Bakery, floor 1: more food and drinks ===== */
  W.extend('kitchen', [
    ...g('meals',
      some('fries', 'צִ׳יפְּס', '🍟'), n('hamburger', 'הַמְבּוּרְגֶר', '🍔'), n('hot dog', 'נַקְנִיקִיָּה בְּלַחְמָנִיָּה', '🌭'), n('taco', 'טָאקוֹ', '🌮'),
      some('spaghetti', 'סְפָּגֶטִי', '🍝'), some('salad', 'סָלָט', '🥗'), some('noodles', 'אֵטְרִיּוֹת', '🍜'), some('meat', 'בָּשָׂר', '🍖'),
      n('chicken leg', 'שׁוֹק עוֹף', '🍗'), some('sushi', 'סוּשִׁי', '🍣'), some('pancakes', 'לְבִיבוֹת', '🥞'),
    ),
    ...g('fruit', n('pineapple', 'אֲנָנָס', '🍍'), n('orange', 'תַּפּוּז', '🍊', 'an orange'), some('cherries', 'דֻּבְדְּבָנִים', '🍒')),
    ...g('drinks', some('tea', 'תֵּה', '🍵'), some('soda', 'סוֹדָה', '🥤')),
  ]);
  W.group('kitchen', 'fruit', ['apple', 'banana', 'grapes']);
  W.group('kitchen', 'vegetables', ['carrot', 'tomato']);
  W.group('kitchen', 'drinks', ['milk', 'water', 'juice']);
  W.group('kitchen', 'meals', ['pizza', 'sandwich', 'soup', 'rice', 'egg']);
  W.group('kitchen', 'sweet things', ['cake', 'ice cream', 'cookie', 'honey', 'bread', 'cheese', 'butter']);
  W.clue('kitchen', 'banana', 'Which yellow fruit do monkeys love?');
  W.clue('kitchen', 'carrot', 'Which orange vegetable do rabbits love?');
  W.clue('kitchen', 'milk', 'What do we drink that comes from a cow?');
  W.clue('kitchen', 'egg', 'What do hens give us?');
  W.clue('kitchen', 'honey', 'What do bees make?');
  W.clue('kitchen', 'cheese', 'Which yellow food has holes and mice love it?');
  W.clue('kitchen', 'pizza', 'Which round food has cheese and tomato on top?');
  W.clue('kitchen', 'apple', 'Which red fruit keeps the doctor away?');
  W.clue('kitchen', 'ice cream', 'What is cold and sweet and comes in a cone?');
  W.clue('kitchen', 'cake', 'What do we eat on our birthday, with candles on top?');
  W.clue('kitchen', 'cookie', 'Which small round biscuit has chocolate chips?');
  W.clue('kitchen', 'soup', 'What do we eat with a spoon when it is hot?');
  W.clue('kitchen', 'sandwich', 'What has two slices of bread with food in the middle?');
  W.clue('kitchen', 'grapes', 'Which small round fruits grow in bunches?');
  W.clue('kitchen', 'pineapple', 'Which tropical fruit has spiky leaves on top?');
  W.clue('kitchen', 'spaghetti', 'Which Italian food is long, and we twirl it on a fork?');
  W.clue('kitchen', 'fries', 'What do we make from potatoes and fry in oil?');
  W.clue('kitchen', 'hamburger', 'What has a meat patty inside a round bun?');
  W.clue('kitchen', 'hot dog', 'What is a sausage inside a long bun?');
  W.clue('kitchen', 'salad', 'What has lettuce, cucumber and tomato?');
  W.clue('kitchen', 'tea', 'Which hot drink do we make from leaves?');
  W.prompts('kitchen',
    (w) => `Yum! I would like ${w.say}.`,
    (w) => `Please pass me ${w.say}.`,
    (w) => `Where is ${w.say}? I am so hungry!`,
    (w) => `Tap ${w.say}, please.`);

  /* ===== The Bakery, floor 2: the sweet shop ===== */
  W.extend('kitchen2', [
    ...g('fruit and vegetables',
      ask(n('coconut', 'קוֹקוֹס', '🥥'), 'Which fruit is hairy and brown, with milk inside?'),
      ask(n('kiwi', 'קִיוִי', '🥝'), 'Which fruit is brown and fuzzy outside and green inside?'),
      ask(n('avocado', 'אָבוֹקָדוֹ', '🥑', 'an avocado'), 'Which green fruit do we make guacamole from?'),
      n('mango', 'מַנְגּוֹ', '🥭'),
      n('melon', 'מֶלוֹן', '🍈'),
      ask(n('broccoli', 'בְּרוֹקוֹלִי', '🥦'), 'Which vegetable looks like a tiny green tree?'),
      ask(n('cucumber', 'מְלָפְפוֹן', '🥒'), 'Which long green vegetable is crunchy?'),
      ask(n('eggplant', 'חָצִיל', '🍆', 'an eggplant'), 'Which vegetable is purple and shiny?'),
      ask(n('chili', 'פִּלְפֵּל חָרִיף', '🌶️'), 'Which small red vegetable is very, very spicy?'),
    ),
    ...g('snacks',
      ask(some('peanuts', 'בֻּטְנִים', '🥜'), 'Which small nuts do we eat as a snack, or make butter from?'),
      ask(n('pretzel', 'בֵּיגֶלֶה', '🥨'), 'Which salty snack is twisted into a knot?'),
      n('bagel', 'בָּגֶל', '🥯'),
      ask(n('birthday cake', 'עוּגַת יוֹם הֻלֶּדֶת', '🎂'), 'What do we blow the candles out on?'),
    ),
  ]);
  W.group('kitchen2', 'sweets', ['donut', 'cupcake', 'pie', 'croissant', 'waffle', 'chocolate', 'candy', 'lollipop', 'popcorn']);
  W.group('kitchen2', 'fruit and vegetables', ['strawberry', 'lemon', 'pear', 'peach', 'watermelon', 'potato', 'corn']);
  W.clue('kitchen2', 'donut', 'Which sweet has a hole in the middle?');
  W.clue('kitchen2', 'cupcake', 'Which small cake has a swirl of cream on top?');
  W.clue('kitchen2', 'pie', 'Which dessert has a crust and is baked in a dish?');
  W.clue('kitchen2', 'waffle', 'Which breakfast food has little squares?');
  W.clue('kitchen2', 'chocolate', 'Which sweet is brown and made from cocoa?');
  W.clue('kitchen2', 'lollipop', 'Which candy is on a stick?');
  W.clue('kitchen2', 'popcorn', 'What do we eat at the cinema?');
  W.clue('kitchen2', 'strawberry', 'Which red fruit has little seeds on the outside?');
  W.clue('kitchen2', 'lemon', 'Which yellow fruit is very sour?');
  W.clue('kitchen2', 'watermelon', 'Which fruit is green outside and red inside, with black seeds?');
  W.clue('kitchen2', 'potato', 'Which vegetable do we make French fries from?');
  W.clue('kitchen2', 'corn', 'Which yellow vegetable grows on a cob?');
  W.prompts('kitchen2',
    (w) => `Which one is ${w.say}?`,
    (w) => `Tap ${w.say}, please.`);

  /* ===== The Bakery, floor 3: the chef kitchen ===== */
  W.extend('kitchen3', [
    ...g('kitchen tools',
      ask(n('fork', 'מַזְלֵג', '🍴'), 'What do we use to twirl spaghetti?'),
      ask(n('chopsticks', 'מַקְלוֹת אֲכִילָה', '🥢', 'some chopsticks'), 'What do people in Asia use to eat rice?'),
      ask(n('timer', 'שָׁעוֹן עֲצִירָה', '⏲️'), 'What do we set to know when the cake is ready?'),
      ask(n('lunch box', 'קֻפְסַת אֹכֶל', '🍱'), 'What do we take to school with our lunch inside?'),
    ),
    ...g('food riddles',
      ask(some('cheese', 'גְּבִינָה', '🧀'), 'Which yellow food has holes and mice love it?'),
      ask(some('bread', 'לֶחֶם', '🍞'), 'What do we slice and put in the toaster?'),
      ask(some('milk', 'חָלָב', '🥛'), 'What do cows give us?'),
      ask(n('egg', 'בֵּיצָה', '🥚', 'an egg'), 'What do hens lay?'),
      ask(some('honey', 'דְּבַשׁ', '🍯'), 'What do bees make?'),
      ask(n('banana', 'בָּנָנָה', '🍌'), 'Which yellow fruit do monkeys love?'),
      ask(n('carrot', 'גֶּזֶר', '🥕'), 'Which orange vegetable do rabbits love?'),
      ask(n('apple', 'תַּפּוּחַ', '🍎', 'an apple'), 'Which red fruit keeps the doctor away?'),
      ask(n('pizza', 'פִּיצָה', '🍕'), 'Which round food has cheese and tomato on top?'),
      ask(n('cookie', 'עוּגִיָּה', '🍪'), 'Which small round sweet has chocolate chips?'),
      ask(some('wheat', 'חִטָּה', '🌾'), 'What do we grind to make flour?'),
    ),
  ]);
  W.group('kitchen3', 'kitchen tools', ['spoon', 'knife', 'plate', 'bowl', 'cup', 'teapot', 'pan']);
  W.group('kitchen3', 'food riddles', ['salt', 'ice']);
  W.clue('kitchen3', 'chef', 'Who wears a tall white hat and cooks in a restaurant?');
  W.prompts('kitchen3',
    (w) => `Which one is ${w.say}?`);

  /* ===== My House, floor 1: clothes, tools, family ===== */
  W.extend('home', [
    ...g('clothes',
      n('shirt', 'חוּלְצָה', '👕'), some('pants', 'מִכְנָסַיִם', '👖'), n('jacket', 'מְעִיל', '🧥'), n('scarf', 'צָעִיף', '🧣'),
      some('boots', 'מַגָּפַיִם', '🥾'), some('sandals', 'סַנְדָּלִים', '👡'), n('cap', 'כּוֹבַע מִצְחִיָּה', '🧢'),
    ),
    ...g('tools and things',
      ask(the('toilet', 'אֲסֵלָה', '🚽'), 'Where do we go when we need the bathroom?'),
      ask(the('shower', 'מִקְלַחַת', '🚿'), 'Where do we wash with water falling from above?'),
      ask(the('flashlight', 'פַּנַּס', '🔦'), 'What do we hold in our hand to see in the dark?'),
      the('battery', 'סוֹלְלָה', '🔋'),
      ask(the('magnet', 'מַגְנֵט', '🧲'), 'What sticks to metal?'),
      ask(the('ruler', 'סַרְגֵּל', '📏'), 'What do we use to measure a line?'),
      the('pen', 'עֵט', '🖊️'),
      the('notebook', 'מַחְבֶּרֶת', '📓'),
      ask(the('hammer', 'פַּטִּישׁ', '🔨'), 'What do we use to hit a nail?'),
      the('wrench', 'מַפְתֵּחַ בְּרָגִים', '🔧'),
      ask(the('trash can', 'פַּח אַשְׁפָּה', '🗑️'), 'Where do we throw our rubbish?'),
      ask(the('calendar', 'לוּחַ שָׁנָה', '📅'), 'What shows the days of the month?'),
      the('newspaper', 'עִתּוֹן', '📰'),
      the('lock', 'מַנְעוּל', '🔒'),
      the('plug', 'תֶּקַע', '🔌'),
    ),
    ...g('people',
      ask(n('mom', 'אִמָּא', '👩', 'my mom'), 'Who is your mother?'),
      ask(n('dad', 'אַבָּא', '👨', 'my dad'), 'Who is your father?'),
      ask(n('baby', 'תִּינוֹק', '👶', 'the baby'), 'Who is very small and drinks milk from a bottle?'),
      ask(n('boy', 'יֶלֶד', '👦', 'the boy'), 'Which child is a boy?'),
      ask(n('girl', 'יַלְדָּה', '👧', 'the girl'), 'Which child is a girl?'),
      ask(n('grandma', 'סַבְתָּא', '👵', 'my grandma'), 'Who is the mother of your mom or your dad?'),
      ask(n('grandpa', 'סַבָּא', '👴', 'my grandpa'), 'Who is the father of your mom or your dad?'),
      ask(n('king', 'מֶלֶךְ', '🤴', 'the king'), 'Which man wears a crown and lives in a castle?'),
      ask(n('queen', 'מַלְכָּה', '👸', 'the queen'), 'Which woman wears a crown and lives in a castle?'),
      ask(n('police officer', 'שׁוֹטֵר', '👮', 'the police officer'), 'Who keeps us safe and helps us when we are lost?'),
    ),
  ]);
  W.group('home', 'furniture', ['chair', 'bed', 'sofa', 'TV', 'door', 'window', 'clock', 'mirror', 'light']);
  W.group('home', 'things we carry', ['book', 'ball', 'key', 'shoe', 'hat', 'phone', 'bag', 'pencil', 'scissors', 'glasses', 'umbrella']);
  W.clue('home', 'bed', 'Where do we sleep at night?');
  W.clue('home', 'TV', 'What do we watch cartoons on?');
  W.clue('home', 'door', 'What do we open to go in or out of a room?');
  W.clue('home', 'key', 'What do we use to unlock the door?');
  W.clue('home', 'book', 'What has pages and a cover, and tells a story?');
  W.clue('home', 'umbrella', 'What do we open when it rains?');
  W.clue('home', 'scissors', 'What do we use to cut paper?');
  W.clue('home', 'pencil', 'What has an eraser on one end?');
  W.clue('home', 'glasses', 'What do we wear on our nose to see better?');
  W.clue('home', 'mirror', 'What shows us our face?');
  W.clue('home', 'bag', 'What do we carry our books to school in?');
  W.clue('home', 'sofa', 'What is big and soft, and the whole family sits on it?');
  W.clue('home', 'light', 'What do we switch on in the room when it is dark?');
  W.clue('home', 'clock', 'What tells us the time on the wall?');
  W.clue('home', 'shirt', 'What do we wear on top, with two sleeves?');
  W.clue('home', 'pants', 'What do we wear on our legs?');
  W.clue('home', 'scarf', 'What do we wear around our neck when it is cold?');
  W.clue('home', 'jacket', 'What has a zipper and sleeves, and we wear it when it is chilly?');
  W.prompts('home',
    (w) => `Please bring me ${w.say}.`,
    (w) => `Tap ${w.say}, please.`,
    (w) => `Do you see ${w.say}?`,
    (w) => `Where is ${w.say} in the house?`);

  /* ===== My House, floor 2: the playroom (toys, music, sports, vehicles) ===== */
  W.extend('home2', [
    ...g('vehicles',
      n('car', 'מְכוֹנִית', '🚗'),
      ask(n('bus', 'אוֹטוֹבּוּס', '🚌'), 'Which big vehicle takes many children to school?'),
      ask(n('train', 'רַכֶּבֶת', '🚆'), 'Which vehicle runs on tracks and goes choo choo?'),
      ask(n('airplane', 'מָטוֹס', '✈️', 'an airplane'), 'Which vehicle has wings and flies from country to country?'),
      ask(n('helicopter', 'מַסּוֹק', '🚁'), 'Which flying vehicle has a big propeller on top?'),
      ask(n('boat', 'סִירָה', '⛵'), 'Which small vehicle floats on the water and has a sail?'),
      ask(n('ship', 'אֳנִיָּה', '🚢'), 'Which huge vehicle crosses the ocean?'),
      ask(n('truck', 'מַשָּׂאִית', '🚚'), 'Which big vehicle carries heavy things?'),
      ask(n('tractor', 'טְרַקְטוֹר', '🚜'), 'Which vehicle helps the farmer in the field?'),
      ask(n('fire truck', 'כַּבָּאִית', '🚒'), 'Which red vehicle puts out fires?'),
      ask(n('taxi', 'מוֹנִית', '🚕'), 'Which car do we call to take us somewhere, and we pay the driver?'),
      ask(n('motorcycle', 'אוֹפַנּוֹעַ', '🏍️'), 'Which vehicle has two wheels and a loud engine?'),
      ask(n('scooter', 'קוֹרְקִינֶט', '🛴'), 'Which vehicle do we ride standing up, pushing with one foot?'),
    ),
    ...g('toys and games',
      ask(n('basketball', 'כַּדּוּרְסַל', '🏀'), 'Which ball do we throw into a high hoop?'),
      ask(the('tennis ball', 'כַּדּוּר טֶנִיס', '🎾'), 'Which small yellow ball do we hit with a racket?'),
      ask(n('volleyball', 'כַּדּוּרְעָף', '🏐'), 'Which ball do we hit over a net with our hands?'),
      ask(some('dice', 'קֻבִּיּוֹת', '🎲'), 'What do we roll in a board game?'),
      ask(some('cards', 'קְלָפִים', '🃏'), 'What do we shuffle and deal in a game?'),
      ask(n('video game', 'מִשְׂחַק וִידֵאוֹ', '🎮'), 'What do we play with a controller in our hands?'),
      ask(the('target', 'מַטָּרָה', '🎯'), 'What do we aim at with an arrow?'),
    ),
    ...g('music',
      ask(n('violin', 'כִּנּוֹר', '🎻'), 'Which instrument has strings and we play it with a bow?'),
      ask(n('saxophone', 'סַקְסוֹפוֹן', '🎷'), 'Which curved instrument do jazz players blow into?'),
      ask(n('microphone', 'מִיקְרוֹפוֹן', '🎤'), 'What do we sing into?'),
    ),
  ]);
  W.group('home2', 'vehicles', ['bike', 'rocket']);
  W.group('home2', 'toys and games', ['teddy bear', 'balloon', 'kite', 'puzzle', 'present', 'crayon', 'robot']);
  W.group('home2', 'music', ['drum', 'guitar', 'piano', 'trumpet', 'headphones']);
  W.group('home2', 'machines', ['camera', 'computer']);
  W.clue('home2', 'bike', 'Which vehicle has two wheels and pedals?');
  W.clue('home2', 'rocket', 'Which vehicle flies to the moon?');
  W.clue('home2', 'drum', 'What do we hit with sticks to make a boom?');
  W.clue('home2', 'guitar', 'Which instrument has six strings and we strum it?');
  W.clue('home2', 'piano', 'Which instrument has black and white keys?');
  W.clue('home2', 'trumpet', 'Which straight, shiny instrument do we blow into, with three buttons?');
  W.clue('home2', 'headphones', 'What do we wear on our ears to listen to music?');
  W.clue('home2', 'camera', 'What do we use to take photos?');
  W.clue('home2', 'computer', 'What has a screen and a keyboard?');
  W.clue('home2', 'balloon', 'What do we blow up, and it floats?');
  W.clue('home2', 'kite', 'What flies on a string in the wind?');
  W.clue('home2', 'puzzle', 'What has many pieces that fit together?');
  W.clue('home2', 'present', 'What do we get on our birthday, in pretty paper?');
  W.clue('home2', 'teddy bear', 'Which soft toy do we hug at night?');
  W.clue('home2', 'robot', 'Which machine can move and talk like a person?');
  W.clue('home2', 'crayon', 'What do we use to colour a picture?');
  W.prompts('home2',
    (w) => `Which one is ${w.say}?`,
    (w) => `Tap ${w.say}, please.`);

  /* ===== My House, floor 3: the attic ===== */
  W.extend('home3', [
    ...g('old things',
      ask(n('suitcase', 'מִזְוָדָה', '🧳'), 'What do we pack our clothes in for a trip?'),
      ask(n('map', 'מַפָּה', '🗺️'), 'What shows us the way to go?'),
      ask(n('compass', 'מַצְפֵּן', '🧭'), 'What has a needle that always points north?'),
      ask(n('telescope', 'טֶלֶסְקוֹפּ', '🔭'), 'What do we use to look at the stars and the moon?'),
      ask(n('microscope', 'מִיקְרוֹסְקוֹפּ', '🔬'), 'What do we use to see very, very tiny things?'),
      ask(n('picture frame', 'מִסְגֶּרֶת', '🖼️'), 'What do we put a photo in and hang on the wall?'),
      ask(n('spider web', 'קוּרֵי עַכָּבִישׁ', '🕸️'), 'What do spiders make to catch flies?'),
      ask(n('box', 'קֻפְסָה', '📦'), 'What is made of cardboard, and we put things in it?'),
      ask(n('hourglass', 'שְׁעוֹן חוֹל', '⏳', 'an hourglass'), 'What uses falling sand to show the time?'),
      ask(n('lantern', 'פָּנָס', '🏮'), 'What do we hang to light up a path?'),
      ask(n('scroll', 'מְגִלָּה', '📜'), 'What is an old paper that we roll up?'),
      ask(some('books', 'סְפָרִים', '📚'), 'What do we find lots and lots of in a library?'),
      ask(n('paintbrush', 'מִכְחוֹל', '🖌️'), 'What do we paint with?'),
      ask(n('diamond', 'יַהֲלוֹם', '💎'), 'What is a very expensive, sparkly stone?'),
    ),
    ...g('spooky and winners',
      ask(n('ghost', 'רוּחַ רְפָאִים', '👻'), 'Who says boo, and is white and floats?'),
      ask(n('bat', 'עֲטַלֵּף', '🦇'), 'Which animal flies at night and sleeps upside down?'),
      ask(n('trophy', 'גָּבִיעַ', '🏆'), 'What big golden cup do we win for being the champion?'),
      ask(n('medal', 'מֵדַלְיָה', '🏅'), 'What do we wear around our neck when we win a race?'),
    ),
  ]);
  W.group('home3', 'clothes', ['watch', 'sunglasses', 'gloves', 'socks', 'dress', 'crown']);
  W.group('home3', 'old things', ['soap', 'bath', 'broom', 'basket', 'bell', 'letter']);
  W.prompts('home3',
    (w) => `Which one is ${w.say}?`);

  /* ===== The Rainbow Shop, floor 1: more colours and bigger numbers ===== */
  W.extend('colours', [
    ...g('blues', col('light blue', 'כָּחֹל בָּהִיר', '#7fc8ff'), col('dark blue', 'כָּחֹל כֵּהֶה', '#12307a'), col('turquoise', 'טוּרְקִיז', '#30d5c8')),
    ...g('greens', col('light green', 'יָרֹק בָּהִיר', '#9be37f'), col('dark green', 'יָרֹק כֵּהֶה', '#1b5e20')),
    ...g('shiny', col('gold', 'זָהֹב', '#ffd700'), col('silver', 'כָּסֹף', '#c0c0c0')),
    num('ten', 'עֲשָׂרָה', 10), num('eleven', 'אַחַד עָשָׂר', 11), num('twelve', 'שְׁנֵים עָשָׂר', 12), num('thirteen', 'שְׁלוֹשָׁה עָשָׂר', 13),
    num('fourteen', 'אַרְבָּעָה עָשָׂר', 14), num('fifteen', 'חֲמִשָּׁה עָשָׂר', 15), num('sixteen', 'שִׁשָּׁה עָשָׂר', 16),
    num('seventeen', 'שִׁבְעָה עָשָׂר', 17), num('eighteen', 'שְׁמוֹנָה עָשָׂר', 18), num('nineteen', 'תִּשְׁעָה עָשָׂר', 19), num('twenty', 'עֶשְׂרִים', 20),
  ]);
  W.group('colours', 'blues', ['blue']);
  W.group('colours', 'greens', ['green']);
  W.group('colours', 'warm colours', ['red', 'orange', 'yellow', 'pink', 'purple', 'brown']);
  W.group('colours', 'plain colours', ['black', 'white', 'gray']);
  W.prompts('colours',
    (w) => `Which one is ${w.kind === 'number' ? `the number ${w.w}` : `the colour ${w.w}`}?`);

  /* ===== The Rainbow Shop, floor 2: shapes and colours together ===== */
  W.extend('colours2', [
    shape('black circle', 'עִגּוּל שָׁחֹר', '⚫', 'black', 'circle'), shape('white circle', 'עִגּוּל לָבָן', '⚪', 'white', 'circle'),
    shape('brown circle', 'עִגּוּל חוּם', '🟤', 'brown', 'circle'),
    shape('black square', 'רִבּוּעַ שָׁחֹר', '⬛', 'black', 'square'), shape('white square', 'רִבּוּעַ לָבָן', '⬜', 'white', 'square'),
    shape('brown square', 'רִבּוּעַ חוּם', '🟫', 'brown', 'square'),
    shape('red heart', 'לֵב אָדֹם', '❤️', 'red', 'heart'), shape('orange heart', 'לֵב כָּתֹם', '🧡', 'orange', 'heart'),
    shape('yellow heart', 'לֵב צָהֹב', '💛', 'yellow', 'heart'), shape('blue heart', 'לֵב כָּחֹל', '💙', 'blue', 'heart'),
    shape('black heart', 'לֵב שָׁחֹר', '🖤', 'black', 'heart'), shape('brown heart', 'לֵב חוּם', '🤎', 'brown', 'heart'),
    shape('white heart', 'לֵב לָבָן', '🤍', 'white', 'heart'),
    shape('orange diamond', 'מְעֻיָּן כָּתֹם', '🔶', 'orange', 'diamond'), shape('red triangle', 'מְשֻׁלָּשׁ אָדֹם', '🔺', 'red', 'triangle'),
  ]);
  W.prompts('colours2',
    (w) => `Where is ${w.say}?`,
    (w) => `Do you see ${w.say}?`);

  /* ===== The Rainbow Shop, floor 3: colour riddles and sums up to a hundred ===== */
  W.extend('colours3', [
    ask(num('one', 'אֶחָד', 1), 'What is two minus one?', 'How many noses do we have?'),
    ask(num('thirteen', 'שְׁלוֹשָׁה עָשָׂר', 13), 'What is ten plus three?'),
    ask(num('fourteen', 'אַרְבָּעָה עָשָׂר', 14), 'What is seven plus seven?'),
    ask(num('fifteen', 'חֲמִשָּׁה עָשָׂר', 15), 'What is ten plus five?'),
    ask(num('sixteen', 'שִׁשָּׁה עָשָׂר', 16), 'What is eight plus eight?'),
    ask(num('seventeen', 'שִׁבְעָה עָשָׂר', 17), 'What is ten plus seven?'),
    ask(num('eighteen', 'שְׁמוֹנָה עָשָׂר', 18), 'What is nine plus nine?'),
    ask(num('nineteen', 'תִּשְׁעָה עָשָׂר', 19), 'What is ten plus nine?'),
    ask(num('twenty', 'עֶשְׂרִים', 20), 'What is ten plus ten?', 'How many fingers and toes do we have, all together?'),
    ask(num('thirty', 'שְׁלוֹשִׁים', 30), 'What is twenty plus ten?'),
    ask(num('forty', 'אַרְבָּעִים', 40), 'What is thirty plus ten?'),
    ask(num('fifty', 'חֲמִשִּׁים', 50), 'What is forty plus ten?'),
    ask(Object.assign(num('one hundred', 'מֵאָה', 100), { say: 'one hundred' }), 'What is fifty plus fifty?'),
  ]);
  W.clue('colours3', 'two', 'What is five minus three?');
  W.clue('colours3', 'three', 'What is five minus two?');
  W.clue('colours3', 'four', 'What is six minus two?');
  W.clue('colours3', 'five', 'What is ten minus five?');
  W.clue('colours3', 'six', 'What is ten minus four?');
  W.clue('colours3', 'seven', 'What is ten minus three?');
  W.clue('colours3', 'eight', 'What is ten minus two?');
  W.clue('colours3', 'nine', 'What is ten minus one?');
  W.clue('colours3', 'ten', 'What is twenty minus ten?', 'How many fingers do we have on both hands?');
  W.prompts('colours3',
    (w) => `Which one is ${w.kind === 'number' ? `the number ${w.w}` : `the colour ${w.w}`}?`);
})(window);
