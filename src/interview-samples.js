import { interviewGroups } from './interviews.js'

// For each topic the first four interviews contain every question once.
// Keep each group of four answers in the same order as the corresponding
// Q5, Q6 or Q7 prompts in interviews.js. Later interviews remix those prompts.
const answers = {
  'survey-pets': [
    'I’d love to have a cat. I live in a small apartment, and I like the idea of reading with a cat on my lap.',
    'I could spend about an hour a day looking after a pet. I have plenty of free time after dinner.',
    'There’s a great walking path along the stream behind my apartment. It has a grassy area where dogs can play.',
    'Last Saturday I spent the afternoon with my sister’s dog. We played with a ball in her backyard for hours.',

    'Sure, I’d be happy to. I can’t have a pet of my own right now, so I’d really enjoy the company.',
    'I’d ask a vet at the clinic near my home. I’d want to know how much food is right for my pet’s age.',
    'It depends on the trip. I’d take a dog to a cabin in the mountains, but a long flight might be stressful.',
    'I’d buy most supplies online. A big bag of pet food can be pretty heavy, so home delivery would be a big help.',

    'I’d ask my friend to think about a typical workday first. Would there be time to walk the dog before work? Then I’d suggest making a monthly budget. Besides food, dogs need regular checkups, and an unexpected visit to the vet can be expensive.',
    'Yes, I think a fenced area for pets would make our building a nicer place to live. Owners could let their dogs run around safely. Also, some kids in my building are afraid of dogs, so they’d feel more comfortable using the playground nearby.',
    'Children can learn to take responsibility for another living thing. For example, my nephew checks his cat’s water bowl every morning before school. He’s also learned to notice how the cat feels. When it hides under the bed, he knows it needs some quiet time.',
    'I’d enjoy working there if the office had a separate space for pets. Taking a short break to play with a dog sounds like a great way to relax. But when I’m on the phone with a customer, I need a quiet place to work.',
  ],
  'survey-rail': [
    'I took a train to Busan last month. I went there for a friend’s wedding and spent the weekend by the beach.',
    'I usually take the number seven bus. It stops right in front of my building and gets me there in fifteen minutes.',
    'I travel by train about once every two months. My younger brother usually comes along when I visit our parents.',
    'I’d love to visit Gangneung by train in January. I’ve always wanted to see snow on the beach there.',

    'I usually put on my headphones and listen to a podcast. Sometimes I just watch the countryside go by.',
    'No, I’d rather save the money for lunch. I do most of my traveling at night, so there isn’t much to see.',
    'I’d buy them as soon as they went on sale, ideally a month in advance. Seats sell out quickly around the holidays.',
    'I’d use a machine. I like being able to compare departure times and prices without feeling rushed by a ticket agent.',

    'I’d recommend a bakery that opens early in the morning. Lots of people at my station are on their way to work and haven’t had breakfast yet. If the bakery sold sandwiches and coffee in a single package, they could pick up breakfast in seconds.',
    'I’d take the direct train even though it takes an extra hour. I usually travel with a large suitcase, and it’s hard to carry it up and down stairs. On a direct train, I could put it away once and enjoy the rest of the ride.',
    'I think a family car would make a big difference. It could have tables where children could draw or play games with their parents. The company could also put a changing table in the restroom nearby so parents wouldn’t have to walk through several cars with a baby.',
    'Yes, I’d use it for weekend trips. I could leave after work on Friday, sleep on the train, and arrive in time for breakfast on Saturday. That would give me a full day to explore the city and save me the cost of a hotel room for one night.',
  ],
  'survey-hotels': [
    'I stayed at a hotel in Jeju in May. I spent three nights there while I was attending a conference.',
    'I stay in hotels three or four times a year. Most of those trips are for work, but sometimes I travel with friends.',
    'I’d love a room overlooking the ocean. Watching the waves from my bed would be a relaxing way to start the day.',
    'I’d pick Gyeongju. There’s a lovely hotel near the lake, and I could rent a bike to explore the area.',

    'I’d rather talk to someone at the front desk. I usually have a few questions about the area when I arrive.',
    'I check the air conditioner first. I have trouble sleeping in a warm room, so I want to make sure it works.',
    'Yes, especially when I’m traveling alone. The staff often know good places nearby where I can order a meal for one.',
    'I would if the hotel faced a busy street. I’m a light sleeper, and a higher floor might be quieter.',

    'I’d choose a hotel near the city center. Most of my meetings take place downtown, so staying there would save me time every morning. I only need to go to the airport twice during a trip, and I can usually take an express bus.',
    'I’d look for a small kitchen with a fridge and a stove. Eating out three times a day gets expensive after a while. A laundry room would also be helpful because guests could pack enough clothes for a few days and wash them at the hotel.',
    'I’d rely on reviews quite a bit, especially recent ones with photos. Once I almost booked a hotel that looked lovely on its website. Several guests mentioned that there was construction next door every morning, so I chose a quieter place a few blocks away.',
    'I’d choose late checkout. I like trying local cafés for breakfast anyway, so I probably wouldn’t eat at the hotel. With a few extra hours, I could go sightseeing in the morning and come back to take a shower before heading to the airport.',
  ],
  'survey-restaurants': [
    'I went to a small Italian restaurant last night. I ordered seafood pasta and shared a green salad with a friend.',
    'I go out for dinner about twice a week. I usually eat with my coworkers after we finish work.',
    'Korean barbecue restaurants are really popular in my neighborhood. On Friday nights, there’s usually a line outside the one near my building.',
    'Most people go out around six or seven on weekends. I try to get there a little earlier to avoid the crowds.',

    'Yes, I check the menu online first. It helps me choose a place that has something for everyone in my group.',
    'I’d wait about twenty minutes. If the wait were any longer, I’d probably look for another restaurant nearby.',
    'I’d sit outside if there was some shade. I spend all day in an office, so I enjoy getting some fresh air.',
    'I love sharing dishes with friends. That way, I can try several things on the menu without ordering too much food.',

    'For my family, a private room with one big table would be ideal. My grandparents have trouble hearing in noisy places, and we all like to talk during dinner. A menu with a few mild dishes would also help because my little cousins can’t eat spicy food.',
    'I’d pick a restaurant that changes its menu every week. I often eat lunch in the same neighborhood, and I get tired of having the same dishes. A changing menu would give me something to look forward to, especially if the chef used fresh seasonal ingredients.',
    'I’d offer two lunch specials each day and let people order them online before they arrive. Most office workers nearby have less than an hour for lunch. If they knew their food would be ready when they got there, they’d be more likely to stop by.',
    'A recommendation from a neighbor would probably convince me. For example, my neighbor and I both love spicy food. If she told me that the new place served a great seafood stew at a reasonable price, I’d invite her to have dinner there with me.',
  ],
  'survey-rewards': [
    'Most coffee shops and bakeries near me offer rewards. One bakery gives regular customers a free loaf of bread every month.',
    'I collect points a couple of times a week, mainly at the supermarket near my home and an online bookstore.',
    'A cashier offered me a membership yesterday. I was buying a birthday present at a department store near my office.',
    'I’d like a coupon for a free item of my choice. I could use it to try something new.',

    'I would if I went there often. I already keep a little stamp card from my favorite sandwich shop in my wallet.',
    'A text message about a week in advance would be perfect. That would give me enough time to plan a shopping trip.',
    'I’d share just the month and day. I enjoy birthday discounts, but I’d rather keep my year of birth private.',
    'I use them as soon as I can. Once I saved up points for a whole year and forgot to use them in time.',

    'Probably not. I’d rather pay a lower price today than wait for a reward I might never use. For instance, if I had to make ten purchases to get a discount, I might actually end up buying things I didn’t need just to earn it.',
    'I’d give members early access to events with popular authors. Those events fill up quickly, so that would be a real benefit. The store could also start a monthly book club. Readers who made friends there would have a reason to come back every month.',
    'I’d pay a small annual fee for free delivery with no minimum order. I often run out of just one or two things, and delivery charges add up quickly. I’d also appreciate free returns, especially for clothes that I can’t try on before buying.',
    'I’d prefer a shared program because I already shop at several small businesses near my home. I could earn points at the bakery in the morning and use them at the flower shop in the afternoon. I’d also have fewer membership cards to keep track of.',
  ],
  'survey-plants': [
    'I could put a plant by my kitchen window. It faces east, so it gets about four hours of morning sunlight.',
    'I’d like to grow basil. I make pasta at least once a week, and fresh basil makes a big difference.',
    'There’s a small flower shop across from my subway station. It sells all kinds of houseplants in colorful pots.',
    'I have three plants at home. I usually take care of them myself, but my sister helps when I’m away.',

    'I’d buy small plants. I tried growing herbs from seeds last spring, and only a few of them came up.',
    'I’d set a reminder on my phone to check the soil twice a week. If it felt dry, I’d water the plant.',
    'Yes, a small plant would make a new apartment feel more like home. I’d choose one that’s easy to care for.',
    'I’d ask my aunt. She has a balcony full of healthy plants, and she’s helped me solve similar problems before.',

    'Even a small balcony has room for a few pots of lettuce. You can pick just enough leaves for a sandwich and leave the rest to grow. That means you always have something fresh to eat and you’re less likely to throw away unused vegetables.',
    'Yes, I’d love to take a class on growing plants in small spaces. My living room doesn’t get much sunlight, so I’d like to learn which plants would do well there. I’d also like to practice moving a plant into a larger pot without damaging the roots.',
    'I wouldn’t use it because taking care of my plants is part of the fun for me. I like checking for new leaves while I drink my morning coffee. Besides, for the cost of a few months of service, I could probably buy several plants of my own.',
    'I’d set up a shelf of plants that are easy to grow and label them according to how much light they need. I’d also give customers a short demonstration of how to check the soil. Many beginners water their plants too often without realizing it.',
  ],
  'survey-weather': [
    'I check the forecast twice a day. I look at it before I get dressed and again before I leave work.',
    'It’s hot and humid here today. That’s pretty typical for July, especially when we’re expecting rain later in the day.',
    'I got the latest forecast from the weather app on my phone. I checked it on the bus this morning.',
    'Spring is the most unpredictable season here. Some days I need a coat in the morning and a T-shirt by lunchtime.',

    'I bring a folding umbrella. It’s small enough to fit in my backpack, so I don’t mind carrying it all day.',
    'Yes, I check the weather where my parents live. They grow vegetables, and I like to know when heavy rain is coming.',
    'I usually look two or three days ahead. That gives me enough time to change my plans if the weather looks bad.',
    'I’d rather read a short summary. I just want to know what to wear and whether I need to bring an umbrella.',

    'An hourly forecast for each neighborhood would be helpful. For example, a delivery driver could plan a lunch break around a heavy shower. On hot days, the report could also show when the temperature is expected to peak so outdoor workers could schedule extra breaks.',
    'First, I’d check when the rain was supposed to start. If it was likely to rain near the end of the event, I’d go and leave a little early. I’d also look at the venue online to see if there was a covered area nearby.',
    'Yes, but I’d only want alerts about severe weather in the area I was visiting. On vacation, I spend a lot of time outside and rarely watch the local news. A warning about a coming storm could give me time to get back to my hotel safely.',
    'Imagine you’re organizing a picnic for your entire office. If you know a few days ahead that it’s going to rain, you can move the event indoors. You might even be able to cancel the outdoor equipment rental in time to get a full refund.',
  ],
  'survey-volunteers': [
    'I’d like to read stories to young children. The public library near my home has a Saturday program for preschoolers.',
    'I could volunteer for about eight hours a month. I usually have two Saturday mornings free, so that would work well.',
    'I’m good at editing photos. I could teach older people at the community center how to improve pictures on their phones.',
    'Saturday would be best for me because I don’t work on weekends and I usually visit my parents on Sundays.',

    'I’d prefer to meet new people. I recently moved to this area, and volunteering seems like a great way to make friends.',
    'I’d start with the city’s website. It has a community page where local groups post events and ask for help.',
    'Yes, as long as I could get there by train. I’d enjoy exploring a new place after the project was over.',
    'Yes, I think so. Volunteers are already giving up their time, and sharing a meal would help them get to know each other.',

    'I’d pair each new volunteer with someone who has been there for a while. That way, beginners would have a familiar face to look for next time. After the first visit, I’d send a thank-you message explaining exactly how their work helped the community.',
    'Yes, because many people want to help but can’t afford to miss a day of work. For example, the food bank near my office needs help sorting donations on weekdays. Even one paid day a year would make it possible for me to volunteer there.',
    'You get to know the people you’re helping and learn what they really need. For example, if you tutor the same child every week, you can see which math problems are still difficult. Then you can plan the next lesson around those problems and track the child’s progress.',
    'I’d start with a cleanup at a nearby park. Students could work in small groups, and a teacher could show them how to sort the things they collect. At the end of the day, they’d be able to see exactly what they had accomplished together.',
  ],
  'survey-sports': [
    'I’d love to see a baseball game with my dad. We’ve been cheering for the same team since I was a kid.',
    'The closest stadium is about five kilometers from my home. I’d take the subway because parking there can be difficult.',
    'I watched a soccer match last Sunday. A few friends came over, and we watched it on the big screen in my living room.',
    'My city hosts a marathon every spring. There are also professional baseball games at the stadium near the river.',

    'I’d get there about forty minutes early. That would give me time to find my seat and watch the players warm up.',
    'Absolutely. I like feeling like part of the crowd, especially when everyone around me is wearing the same colors.',
    'I’d check the team’s official resale site. Sometimes fans who can’t make it to the game list their tickets there.',
    'I’d eat before the game. Food at the stadium is expensive, and I don’t want to miss anything while waiting in line.',

    'I’d use the big screen to explain a few basic rules before the game starts. During breaks, the stadium could replay important moments with a short explanation. When I went to my first baseball game, I had no idea why everyone was cheering after certain plays.',
    'I’d choose several regular games. I enjoy spending time with friends at the stadium just as much as I enjoy watching the game. Also, if my team played badly one night, I’d still have a chance to see them win later in the season.',
    'At the stadium, you can feel the excitement build as the crowd starts to cheer. You can also choose what to watch. For example, at a soccer match, I like watching how my favorite player moves around the field even when he doesn’t have the ball.',
    'I’d organize a short practice session for children before the game. They could learn to throw a ball or take a few swings with help from a coach. Afterward, families could take pictures with the team mascot and have a souvenir to bring home.',
  ],
  'survey-haircuts': [
    'I got a haircut two weeks ago. I went to a little salon on the second floor of my office building.',
    'I get my hair cut about once every six weeks. It usually takes half an hour, including the shampoo.',
    'There are four salons within walking distance of my home. They’re busiest on Saturday afternoons, especially before a holiday.',
    'I’d choose the first appointment in the morning. That way, I wouldn’t have to wait if an earlier appointment ran late.',

    'Definitely. I find it hard to explain how short I want my hair, and a picture makes that much clearer.',
    'I enjoy a little conversation at first. After a busy day at work, though, I usually prefer to sit quietly and relax.',
    'I’d like to book online. I can compare available times and choose my favorite stylist without having to make a phone call.',
    'I would if I could try them during my appointment. I’d want to see how they work on my hair before paying for them.',

    'Yes, I’d probably follow my stylist across town. My hair is naturally curly, and it took me years to find someone who could cut it the way I like. Since I only go every few weeks, I wouldn’t mind spending a little extra time on the subway.',
    'I’d look for recent photos of haircuts the salon had done, especially on people with hair like mine. I’d also want to see a clear price list. Some salons charge extra for washing or drying your hair, and I’d like to know the full cost in advance.',
    'I’d try it for a simple trim, especially if an experienced stylist was there to supervise. I could save some money and give a student a chance to practice. For a big change right before a special event, though, I’d probably book my usual stylist.',
    'I’d turn it into a comfortable waiting area with a few chairs and a place to charge a phone. I’d also put out a photo album showing the work of different stylists. Customers could look through it and pick a style while they waited for their appointment.',
  ],
  'survey-payments': [
    'I bought an iced latte on my way to work this morning. I paid for it by tapping my phone at the counter.',
    'I use cash about once a week. I usually spend it on fruit or street food at the outdoor market.',
    'There’s a cash machine in the convenience store downstairs. I use it about twice a month, usually on weekends.',
    'Most small shops near me take cash and cards. Quite a few also let customers pay by scanning a code on their phones.',

    'I keep receipts for expensive things in case I need to return them. For everyday purchases, I usually just check my banking app.',
    'Yes, I’d love to try it. I often go running without a wallet, and I could stop for a drink on the way home.',
    'I usually pay the whole bill with my card. Then my friends send me their share through a banking app.',
    'I’d feel a bit nervous. Sometimes a card reader won’t accept my card, so I like to carry a little cash as well.',

    'For people who already pay by card, the line might move faster because nobody has to count change. But it can be inconvenient for others. For example, my nephew gets his allowance in cash, so he couldn’t even buy a snack at one of those stores.',
    'It depends on how often I could get the discount. A small saving on one purchase wouldn’t convince me to open another account. But if I could get a discount every time I paid for my daily bus ride, I’d definitely consider signing up.',
    'You don’t need to count unfamiliar coins while people are waiting behind you. Also, many payment apps show you a record of each purchase right away. On my last trip, I used that list every evening to check how much I’d spent on food and transportation.',
    'I’d start with cash because children can actually see how much money they have left. For example, a teacher could give each student ten coins and set up a pretend store. After buying a toy, students could count their remaining coins and decide whether they could afford a snack.',
  ],
  'survey-decor': [
    'The walls in my room are light blue. I chose the color myself because it reminds me of the sky on a clear day.',
    'I’d start with the living room. It’s where I spend most of my free time, and it looks a little empty.',
    'I have a framed picture of the sea above my desk. I bought it at an outdoor market on Jeju Island.',
    'There’s a home furnishings store next to the train station. It sells everything from small candles to large wall clocks.',

    'Yes, I put up a small tree and some lights in December. It makes the living room feel warm and welcoming.',
    'I’d choose a painting. A colorful landscape would brighten up the room and give guests something interesting to talk about.',
    'I’d ask my older sister. She’s really good at matching colors, and she knows what the rest of my furniture looks like.',
    'Yes, I’d love to make a photo collage. I have lots of pictures from family trips that I’d like to display.',

    'I’d start by clearing the floor and putting small items in boxes under the bed. Then I’d move any tall furniture away from the window to let more light in. Even opening the curtains all the way can make a room feel bigger.',
    'Yes, especially if I could pay for just one visit. I’m good at choosing colors, but I have trouble figuring out where furniture should go. A professional could suggest a layout that leaves enough space to walk around before I spend money on a new sofa.',
    'I’d suggest that each person bring a few pictures of rooms they like. They might discover that they both like wooden furniture, for example. They could start with the things they agree on and then take turns choosing smaller items like cushions and lamps.',
    'I’d make changes gradually. You need to spend some time in a room to understand how you’ll use it. When I moved into my apartment, I planned to put my desk by the window. After a week, I realized the afternoon sun would make it hard to work there.',
  ],
  'survey-school-meals': [
    'I usually ate in the school cafeteria. My two best friends and I always tried to get a table by the window.',
    'My favorite was chicken curry with rice. We had it about twice a month, usually on a Friday.',
    'Our lunch break started at twelve thirty and lasted fifty minutes. That left us enough time to play outside after eating.',
    'We could get water from a dispenser in the cafeteria. Sometimes we also got a carton of milk or fruit juice.',

    'I’d choose the school meal. I liked having something hot for lunch, especially on cold winter days when we had soup.',
    'I think once a week would be great. Students could try something different while still enjoying most of their favorite dishes.',
    'Yes, if there are tables in a safe area like a courtyard. It’s nice to get some fresh air between classes.',
    'Yes, I think I would have enjoyed it. It would have been a chance to talk to students from other classes.',

    'I’d let students choose between a small serving and a regular one, especially for rice and soup. They could always come back for more if they were still hungry. I’d also offer tiny samples of new dishes so students could taste them before taking a full portion.',
    'Yes, students are more likely to try a dish if they helped choose it. For example, the school could ask them to vote on three different ways to prepare carrots. Even students who usually avoid vegetables might discover that they enjoy roasted carrots with a little honey.',
    'Students get a chance to taste foods they might never have at home. It can also lead to interesting conversations. I remember trying a Vietnamese noodle dish at school, and a classmate told us how his grandmother made it for the whole family on weekends.',
    'I’d spend the money on better ingredients. Students only sit in the cafeteria for a short time, but what they eat can affect how they feel all afternoon. Fresh fruit and a good source of protein at lunch would help them stay focused during their last few classes.',
  ],
  'survey-presentations': [
    'I gave a presentation at work last Friday. I showed my team the results of our latest customer survey.',
    'I could talk about running a first marathon. I trained for one last year, and I learned a lot from my mistakes.',
    'I speak at a team meeting once a week. There are usually about ten people in the room, including my manager.',
    'I’d practice in my living room and ask my roommate to listen. She’s good at pointing out things that sound confusing.',

    'I prefer slides because I can prepare charts in advance. That saves time and helps me remember what to say next.',
    'I take a few slow breaths and practice my opening sentence out loud. Once I get started, I usually feel much better.',
    'Yes, I’d find it really useful. I tend to speak quickly when I’m nervous, and a recording would help me notice that.',
    'I prefer to take questions at the end. That way, I can finish my main points without losing my train of thought.',

    'I’d begin with a problem the audience has actually faced. For example, in a talk about how batteries work, I’d ask why a phone sometimes shuts down in cold weather. Then I’d use a simple diagram to explain the answer one step at a time.',
    'I’d rather work with a partner. We could each cover the part we know best and give each other feedback during practice. Also, if someone in the audience asked a difficult question, I’d feel more confident knowing that my partner could help me answer it.',
    'Yes, regular practice can make speaking in public much less stressful. When I was in school, our teacher asked us to give a short talk about a hobby every month. By the end of the year, even the shy students were comfortable answering questions from the class.',
    'I’d use larger text and less information on each slide because some people might be watching on their phones. I’d also pause every few minutes to check the chat for questions. Online, it’s hard to tell from people’s faces whether they understand what I’m saying.',
  ],
  'survey-board-games': [
    'The first board game I learned was checkers. My grandfather taught me how to play during a summer visit.',
    'I play board games about twice a month. My friends and I usually meet at a board game café near campus.',
    'I’d like to learn chess. My brother plays every evening, and I’d love to be able to play a game with him.',
    'The library near my apartment lends board games. You can borrow one for a week with a regular library card.',

    'Yes, I like the element of luck. Even someone who’s playing for the first time has a chance to win.',
    'About twenty minutes would be ideal. That way, we could play several rounds and everyone would get another chance to win.',
    'I’d rather watch someone play a few turns. It’s much easier to understand the rules when I can see what happens.',
    'I’d invite three friends. Most of the games I own work well with four players, and we’d all fit around my kitchen table.',

    'I’d look for a game with pictures instead of long written instructions. Young children could follow along without asking an adult to read every card. Short turns would also help. For example, everyone could roll a die and move a piece to a matching color.',
    'I’d rather play a game where we all work together. It’s fun to talk through different ideas and agree on a plan. Last weekend, my friends and I played a game where we had to escape from an island. Even when we lost, we laughed about our mistakes.',
    'Yes, especially on quiet weekday afternoons. A few quick games could encourage groups of friends to stay longer and order another drink. I’d start with games that have simple rules and very few pieces so the staff could check and clean them easily.',
    'A teacher could turn a map into a board game for a geography lesson. Students would draw a card naming a city and move their piece to the right location. To earn an extra turn, they could share one interesting fact about that city with the class.',
  ],
  'survey-podcasts': [
    'I’d enjoy a podcast about the history of Seoul. I’m curious about how familiar streets and neighborhoods got their names.',
    'I’d have time on my morning commute. I spend about half an hour on the subway, and I usually get a seat.',
    'I’d use my phone with wireless earbuds. I could listen while taking my evening walk in the park near my apartment.',
    'A lot of my friends listen to comedy podcasts. A few coworkers also follow short news programs on their way to work.',

    'I would if the athlete talked about daily training. I’m interested in how professional athletes stay motivated during a long season.',
    'I’d say twenty to thirty minutes. That’s long enough to explore a topic but short enough to finish in one sitting.',
    'Definitely. I’d love to hear how longtime residents remember my neighborhood before all the new apartment buildings went up.',
    'I’d ask a friend who shares my interests to recommend a favorite episode. Then I’d listen to it on my way home.',

    'I’d prefer a different story each week. I sometimes go several weeks without listening to a podcast, especially when I’m busy at work. With separate stories, I could jump back in whenever I had time without trying to remember what happened in the last episode.',
    'I’d pay for extra episodes if I could send in questions and hear an expert answer them. For example, I’m learning to take better photos, and I’d love to hear a photographer explain how to handle difficult lighting in situations that listeners describe.',
    'The company could interview someone from a different department each week. A new employee could learn who handles travel expenses or where to get computer help. I’d also include short stories from recent hires about mistakes they made during their first month and how they fixed them.',
    'Yes, a transcript makes an episode accessible to people who have trouble hearing. It’s also useful for language learners like me. If I miss a word during an interview, I can find it in the transcript, look it up, and listen to that part again.',
  ],
  'survey-snacks': [
    'I had a banana and a handful of almonds this afternoon. I ate them at my desk around three.',
    'I usually buy snacks at the convenience store next to my office. I stop by two or three times a week.',
    'When I was a child, chocolate pies and shrimp crackers were really popular. My friends and I often traded them at school.',
    'I’d take some plain crackers. They’re easy to carry, and they don’t have a strong smell that might bother other passengers.',

    'Yes, especially when I’m trying something new. I like finding out whether my friends enjoy the same flavors I do.',
    'I usually have a cup of green tea. It goes well with sweet snacks, and I enjoy the short break from work.',
    'Sure, I’d be curious to taste it. A small sample would help me decide whether to buy a whole bag.',
    'It’s pretty important to me. I often compare labels and choose the yogurt or cereal bar with less added sugar.',

    'I’d offer fresh fruit, plain crackers, and a few high-protein options like yogurt. Some people just want something light, while others need a snack that keeps them full until dinner. I’d also make sure every item had a clear ingredient label for people with food allergies.',
    'I’d buy a large package because it usually costs less per serving and creates less waste. When I buy a big bag of nuts, for example, I put a small amount in a reusable container each morning. It’s just as easy to carry to work.',
    'I’d put cups of fresh fruit and boiled eggs near the checkout counter where people could see them. I’d also offer a discount on a bottle of water with either snack. Customers in a hurry could grab a healthy combination without searching all over the store.',
    'I’d choose yakgwa, a traditional Korean honey cookie. It’s sweet and chewy, and it goes really well with tea or coffee. I’d work with local cafés overseas to offer a small sample with each drink and put a short story about the cookie on the package.',
  ],
  'survey-parcels': [
    'I received a package yesterday afternoon. It contained a pair of running shoes and some socks I’d ordered last week.',
    'I can send packages from the convenience store on the corner. It’s only a five-minute walk from my apartment.',
    'I usually get about six packages a month. Most of them contain household items that I order on a regular basis.',
    'I often send local snacks to my parents. I also mail birthday presents to friends who live in other cities.',

    'I’d like a text message with a photo showing where the package was left. That would make it easy to find.',
    'Yes, as long as the box was still strong enough. I’d remove the old label and seal it with fresh tape.',
    'I usually check once on the day it ships. If it’s something expensive, I check again on the delivery day.',
    'Yes, if my neighbor asked me in advance. I’d send a quick message when it arrived and keep it inside until they returned.',

    'I’d prefer a secure locker because my apartment door is right next to the elevator. A lot of people walk past it every day, and I’d worry about a package disappearing. There’s a locker in the lobby, so I could pick it up on my way upstairs.',
    'I’d let customers choose a two-hour delivery window, including evenings and weekends. I’d also send them a message before the driver leaves the warehouse. If their plans had changed, they could have the package sent to a nearby pickup point with just a few taps.',
    'First, I’d wrap the item in several layers of bubble wrap and put it in a sturdy box. Then I’d fill the empty spaces with crumpled paper so it couldn’t move around. Before sealing the box, I’d gently tilt it to check that everything stayed in place.',
    'I wouldn’t pay a monthly fee because I only send a few packages a year. However, it could be a great deal for someone who sells handmade jewelry online. They might mail dozens of small orders each month, so a fixed fee could save them quite a bit.',
  ],
}

export const interviewSamples = new Map()
for (const { id, items } of interviewGroups) {
  const samples = answers[id]
  items.slice(0, 4).forEach((questions, row) => {
    questions.forEach((question, column) => interviewSamples.set(question, samples[column * 4 + row]))
  })
}
