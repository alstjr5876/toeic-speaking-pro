// Keep original V5 sessions reviewable using the exact prompts stored in each session.
import { surveys, opinions } from './content.js'

const interviews = {
  'grocery shopping': [
    'I bought groceries yesterday evening at the supermarket across from my apartment. I picked up some fruit and eggs on my way home.',
    "Yes, I keep a list on my phone. It helps me remember what I need, especially when I'm shopping in a hurry.",
    "I'd shop there more often if the store sold vegetables in smaller packages. I live alone, so it's hard to finish a whole bag of carrots before they go bad. I'd also appreciate a discount on fresh food in the evening, since that's when I usually shop.",
  ],
  commuting: [
    'I usually take the subway to work. It takes me about forty minutes, including a short walk from the station to my office.',
    'I like listening to a comedy podcast on the train. It puts me in a good mood before I start work.',
    "Yes, I'd be happy to give up a little space to get home earlier. If I lived within walking distance of my office, I could save an hour a day. That would give me enough time to cook dinner and go for a walk.",
  ],
  'coffee shops': [
    'I go to a coffee shop about three times a week, and I usually order an iced latte with an extra shot.',
    "I'd prefer one near a park because I like to sit by the window and watch people walking their dogs.",
    "I'd suggest an evening book club. A lot of people in my neighborhood work during the day, so meeting after dinner would be convenient. The shop could choose a short story each week so even busy customers would have time to read it and join the discussion.",
  ],
  'mobile photography': [
    'The last photo I took on my phone was of my cat sleeping in a cardboard box this morning.',
    'I send most pictures to friends in a group chat. For family trips, I usually put them in a shared album.',
    'A good night mode matters most to me. I love exploring outdoor markets after sunset, and a lot of my older photos look dark and blurry. With a good night mode, I can capture the colors of the food stalls without using a flash.',
  ],
  'parks in your area': [
    'The nearest park is behind the elementary school, about five minutes from my apartment. I go there almost every evening.',
    'I think fall is the best season. The air is cool enough for a long walk, and the trees turn bright red.',
    "I'd improve the parks we already have. There's a park within walking distance of almost every apartment building in my neighborhood, but many of the paths are uneven. Fixing them and adding lights would make evening walks safer, especially for older residents.",
  ],
  'watching movies': [
    'I watched a mystery movie last Saturday with my older sister. We saw it at a small theater near her office.',
    'I usually watch the trailer first. If the story sounds interesting, I ask a friend with similar taste what she thought of it.',
    "I'd go to the theater for a chance to meet the people who made the movie. For example, after a mystery film, the director could talk about the clues hidden in each scene. I'd love to ask about a detail I noticed and hear other viewers' ideas.",
  ],
  'using calendars': [
    'I use the calendar on my phone. I check it every morning after breakfast and again before I go to bed.',
    "I put work deadlines, dentist appointments, and dinner plans on my calendar. I also set reminders for my friends' birthdays.",
    'Yes, it saves my family a lot of phone calls. My brother and I share a car, so we put our driving plans on the same calendar. If I see he needs the car on Saturday, I can book a train ticket in advance.',
  ],
  'exercise habits': [
    'I prefer to exercise early in the morning. I usually go for a run along the river near my apartment.',
    "Sure, I'd love to try a yoga class. A free session would help me decide whether to sign up for a full course.",
    "I'd suggest adding a little exercise to something you already do every day. For example, you could get off the bus one stop early and walk the rest of the way to work. You could also do a few stretches while you wait for your morning coffee.",
  ],
  'buying gifts': [
    'The last person I bought a gift for was my dad. I got him a pair of hiking gloves for his birthday.',
    'I look at photos my friends have posted recently. They often give me ideas about what my friends might need for a hobby.',
    "I'd rather get a surprise gift. I love finding out what someone remembers about me. Last winter, a friend gave me a mug from a little cafe we had visited on vacation. Every time I use it, I think about that trip and how much fun we had.",
  ],
  libraries: [
    'The closest library is next to the community center. I usually ride my bike there, and it takes about ten minutes.',
    "I'd be more likely to borrow a book because I already have a streaming subscription that includes most movies I want to watch.",
    'A library could offer evening workshops on writing resumes and preparing for job interviews. Many young adults are looking for their first full-time job and would appreciate free advice. It could also provide quiet rooms where people could practice interviews with a friend.',
  ],
  'food delivery': [
    'I ordered dinner last night because I got home late. I had fried chicken and a small salad delivered to my apartment.',
    "About thirty minutes seems reasonable for a meal from a nearby restaurant. I'd expect to wait a little longer on a rainy evening.",
    "I'd pay a little extra if I had a tight schedule. Last week, I had just forty minutes between two meetings, and I hadn't eaten lunch. Paying for faster delivery gave me enough time to enjoy a warm meal before my next meeting started.",
  ],
  'online classes': [
    "I'd like to study video editing online because I want to turn the short clips from my travels into a movie.",
    "I'd use my laptop for an online class. Its screen is big enough to show the lesson and my notes side by side.",
    "I'd choose a recorded class because I often work late and can't commit to a fixed schedule. I could watch a lesson on the weekend and pause it to practice each step. If I missed something important, I could simply play that section again.",
  ],
  'planning vacations': [
    'I usually take a vacation in early September, after the summer crowds are gone. My husband and I often travel together.',
    'I like to book a room about two months before a trip. That gives me plenty of time to compare prices and locations.',
    'The biggest advantage is getting practical tips that are hard to find online. In Busan, our host told us about a bus that stopped right above a popular beach. We got a great view of the coast and avoided a long climb back up the hill.',
  ],
  'listening to music': [
    "I listen to acoustic pop most often. I usually play it in the evening while I'm cooking dinner or doing the dishes.",
    "I discover new music through playlists my friends share with me. When I like a song, I look up the artist's other work.",
    'Yes, as long as the volume is low. Soft music makes a store feel welcoming, and I tend to spend more time looking around. In a clothing store, for example, I enjoy hearing light jazz while I browse, but I still want to hear the salesperson clearly.',
  ],
  'household chores': [
    'I wash the dishes more often than anything else. It usually takes me about ten minutes after each meal.',
    'I actually enjoy folding laundry. I can watch a show while I do it, and I like seeing everything neatly stacked.',
    "I'd buy a robot vacuum to clean the floors. My dog sheds a lot, so by the time I come home from work, there's hair everywhere. I could set the vacuum to run in the afternoon and spend more time walking my dog in the evening.",
  ],
  'clothing stores': [
    'I bought a light blue shirt last weekend. I needed something comfortable to wear to the office during the summer.',
    "I usually shop on my own, but I ask a salesperson for help when I'm trying to choose between two sizes.",
    "A generous return policy is more useful to me. Sometimes a jacket feels fine in the store, but when I try it on over a sweater at home, it's too tight. I'd like to be able to exchange it even if I can't get back to the store right away.",
  ],
  'news habits': [
    'I get most of my news from a newspaper app on my phone. I check the headlines twice a day.',
    "I'm especially interested in changes to local bus routes because I rely on public transportation to get to work every day.",
    "I check where the story came from and when it was published. Then I look for another reliable source that reports the same facts. For example, if a friend sends me news about a subway closure, I check the transit agency's website for an official notice.",
  ],
  'neighborhood festivals': [
    "I'd love to attend a street food festival with my cousins. We enjoy sharing different dishes and trying new flavors together.",
    "I'd check my local community app first. People often post festival schedules and pictures of the event site a few days in advance.",
    "I'd plan activities families could do together, like making pottery or decorating cookies. That way, parents could join in while their children learn something new. I'd also set up a shaded area near the music stage so everyone could sit down and enjoy a snack.",
  ],
  'using a bicycle': [
    "I'd ride along the river because the path is flat and wide. There are also plenty of places to stop for a break.",
    "I'd rather rent a bicycle. I only ride a few times a month, and I don't have much storage space at home.",
    'I think we need bike lanes that connect residential areas to subway stations. Right now, riders have to share busy roads with cars for part of the trip. Secure bike parking at each station would also help people feel comfortable leaving their bikes there all day.',
  ],
  breakfast: [
    'Yesterday I had toast, a boiled egg, and a cup of tea for breakfast. I ate at my kitchen table before work.',
    'I usually spend about ten minutes making breakfast. I prepare a few things the night before so I can leave home on time.',
    "I wouldn't use that service every morning. I like having a simple breakfast at home, and it costs very little to make toast or oatmeal. Besides, my schedule changes during the week, so some days I might have to leave before the food arrived.",
  ],
  'smartphone applications': [
    'I use a messaging app more than any other app on my phone. I use it to chat with friends and share photos.',
    "I delete an app if it keeps sending me unnecessary notifications or if I haven't opened it in a few months.",
    "I'd rather pay once for an app I use every day. For instance, I use a timer when I study English, and an ad with sound can really break my concentration. A small one-time payment would let me focus on my practice without those interruptions.",
  ],
  'reading for pleasure': [
    'I enjoy reading detective novels. I usually sit in a comfortable chair by the living room window and read after dinner.',
    'I prefer reading on paper because I can take a break from screens after spending most of my day on a computer.',
    "I'd start with a book about something the person already enjoys. A soccer fan, for instance, could read a favorite player's life story. I'd also suggest keeping the book by the bed and reading just a few pages every night before going to sleep.",
  ],
  'meeting friends': [
    'I met a friend from college last Friday. We had dinner at a noodle shop near the station after work.',
    "I like making plans a few days ahead because it's easier to find a time that works for both of us.",
    "I'd take my friend to the traditional market near my house. We could try freshly made dumplings and pick out some snacks to share. The market is also close to a riverside trail, so we could take a walk afterward and catch up in a quieter place.",
  ],
  'home offices': [
    "I'd work at the desk in my bedroom. I'd use my laptop, a wireless keyboard, and a large monitor for the project.",
    "I concentrate better in a quiet space. Even a little background noise can distract me when I'm trying to write a report.",
    "I'd replace my desk chair with one that has adjustable armrests and better back support. My shoulders often hurt after a few hours of typing. I'd also hang thicker curtains so I could keep the afternoon sun from shining directly on my monitor.",
  ],
  'visiting museums': [
    "I'd like to visit a natural history museum with my nephew. He's fascinated by dinosaurs, and I'd love to see the fossils too.",
    "Yes, I'd pay a little extra. A good guide can tell me interesting stories about objects I might otherwise walk right past.",
    'Museums could feature a different local artist every few months and invite that artist to lead a weekend workshop. Visitors would have a reason to come back and learn a new skill. A reasonably priced annual pass would make those return visits even more attractive.',
  ],
  'secondhand goods': [
    "I'd buy a used bookshelf. I'd look for one on a neighborhood marketplace app so I could pick it up nearby.",
    "Yes, I'd feel comfortable selling something to a stranger if we could meet in a busy public place during the day.",
    "I'd check how well the device works and how much it might cost to fix. For a used phone, I'd test the camera and speakers and check the battery health. If it needed a new battery, I'd include that expense when comparing prices.",
  ],
  'planning a party': [
    "I'd hold a small party in my apartment and invite about eight people. That's how many guests can sit around my dining table.",
    'I like sending invitations through a group chat. Everyone can see the details and let me know right away if they can come.',
    "I'd spend more on food because sharing a good meal is my favorite part of a party. I'd order a few different dishes so everyone could find something they liked. For entertainment, we could play board games I already own and listen to a playlist my friends made.",
  ],
  'learning languages': [
    "I'd like to learn Japanese next because I travel to Japan quite often and want to talk with people I meet there.",
    "I could spend about thirty minutes a day studying. I'd review vocabulary on the bus and practice speaking for ten minutes after dinner.",
    'Yes, a conversation partner gives you a chance to respond to real questions on the spot. When I practiced English with a classmate, she sometimes asked me to explain an idea in a different way. That helped me keep talking even when I forgot a word.',
  ],
  'customer service': [
    "I contacted customer service last Monday because my package hadn't arrived. I needed help finding out where it was.",
    'I prefer online chat because I can send a screenshot of the problem and save the instructions to read again later.',
    'The business should apologize and send the correct item as quickly as possible. It should also arrange to pick up the wrong product at no cost to the customer. If the correct item is out of stock, the customer should have the option of getting a full refund.',
  ],
  'day trips': [
    "I'd go to Suwon for a day trip. I'd take the train from Seoul and then catch a bus to the fortress.",
    'I always pack a small portable charger because I use my phone for maps, train tickets, and photos throughout the day.',
    "For a day trip, I'd follow a planned route. With only a few hours to explore, I want to spend my time visiting interesting places instead of figuring out where to go next. I'd check opening hours in advance and leave enough time to catch my train home.",
  ],
  recycling: [
    'I recycle cardboard boxes and plastic bottles most often. I take them to the recycling area behind my apartment building.',
    'Yes, every building in my apartment complex has clearly marked bins near the entrance, so I can easily find the right one.',
    'My office could put reusable mugs next to the coffee machine and provide a place to wash them. That would save dozens of paper cups every day. We could also share meeting materials online and set our printers to print on both sides by default.',
  ],
  'keeping in touch': [
    'I contact my younger sister most often. We send each other short messages and funny photos throughout the day.',
    "I prefer calling when I need a quick answer, especially if I'm trying to find someone in a crowded place.",
    "Yes, seeing a friend's expressions makes a conversation feel more personal. My closest friend moved overseas last year, and we have breakfast together on a video call every Sunday. Sometimes she shows me around her new apartment, which helps me feel connected to her everyday life.",
  ],
  'repair services': [
    'The last thing I had repaired was my watch. The shop replaced the broken glass, and the repair took about two days.',
    "I'd ask my neighbors for recommendations and then read recent reviews to see whether the shops finish repairs on time.",
    "I'd consider the age of the appliance and get a repair estimate first. If a two-year-old washing machine needed a small part, I'd have it fixed. If an older machine kept breaking down, I'd probably replace it to avoid paying for several more repairs.",
  ],
}

export const surveySamples = new Map(
  surveys.flatMap(([topic, ...questions]) => questions.map((text, i) => [text, interviews[topic]?.[i]])),
)

// Keyed by the central question or statement so a change in ordering cannot
// silently associate an answer with a different opinion prompt.
const responses = {
  'All high school students should learn how to manage a personal budget.':
    "I agree that every high school student should learn to make a budget. Many students get their first part-time job in high school, so they have a chance to use that skill right away. When I got my first paycheck, I spent most of it on a new jacket. A week later, I realized I didn't have enough money left for bus fares. A simple exercise in planning a month's expenses would have helped me set aside money for transportation and still save up for that jacket.",

  'Small companies offer better opportunities for career development than large companies.':
    "I think a small company can be a great place to grow, especially early in your career. On a small team, you often get to try several different jobs. My first job was at a bakery with six employees. I started at the cash register, but soon I was taking photos for our website and planning weekend promotions. That's how I discovered I enjoyed marketing. I also worked closely with the owner, who showed me how to measure sales after each promotion. Those experiences helped me get my next job.",

  'A city should offer free public transportation on weekends.':
    "I'd support free public transportation on weekends. It could make family outings more affordable and reduce traffic around popular attractions. Last month, my sister wanted to take her three children to a free concert downtown. Once she added up the round-trip bus fares for everyone, driving seemed cheaper. She ended up spending half an hour looking for parking near the concert hall. If the bus ride had been free, she would have left the car at home. That would have saved her money and freed up space downtown.",

  'When hiring employees, practical experience is more important than a college degree.':
    "For most jobs in my field, I'd give more weight to practical experience. I work in event planning, where a lot can go wrong at the last minute. Once, the main speaker at a conference missed her flight. A colleague who had organized dozens of events quickly moved a workshop to the morning and arranged a video call with the speaker for the afternoon. He knew exactly whom to contact. When I interview someone, hearing how they handled a problem like that tells me a lot about their abilities.",

  'People should set aside one day a week to avoid using social media.':
    "I agree that taking one day off social media each week is a good idea. It's easy to lose track of time when you're scrolling through photos and videos. I used to spend most of Sunday morning in bed looking at my phone. A few months ago, I decided to stay off social media on Sundays and started going to a nearby park with my brother. We get some exercise and have time to talk about our week. I feel much more rested by Monday morning, too.",

  'Schools should start later in the morning so that students can get more sleep.':
    "I support a later start to the school day because students need to be alert to learn. In high school, I had to catch a bus at six thirty, and I often struggled to stay awake in my first class. One semester, our math class moved to second period. I could follow the teacher's explanations much more easily, and I spent less time reviewing the same material at home. I think an extra half hour of sleep could make that first class more useful for everyone.",

  'Working in an open office makes it easier for teams to solve problems.':
    'I disagree. An open office can make it difficult to concentrate long enough to solve a complicated problem. My team once spent an afternoon trying to figure out why two sales reports showed different totals. Our desks were near the reception area, and every phone call interrupted our discussion. Eventually, we moved into a small meeting room. Within twenty minutes, we noticed that one report included canceled orders. Having a quiet place where we could look at the figures together made a real difference.',

  'The best way to learn about a culture is to eat meals with local families.':
    'I agree because sharing a meal gives you a chance to see everyday customs and ask questions about them. When I visited a friend in another country, her family invited me to lunch. Three generations gathered around the table, and everyone helped prepare a different dish. Her grandmother showed me how to make a soup they serve on birthdays and told me how the recipe had changed over the years. I learned about their family traditions and even picked up a few expressions they use to welcome guests.',

  'A company should give employees paid time off to volunteer in their communities.':
    'I think companies should offer a few paid hours each month for volunteer work. Many community organizations need help during regular business hours, when most employees are busy. Last spring, my company gave our team an afternoon to help at a local food bank. We packed enough food for a hundred families, and I worked with people from other departments for the first time. A few weeks later, I felt comfortable asking one of them for help with a project. Both the community and our company benefited.',

  'New buildings in city centers should include public green spaces.':
    "I agree that new buildings downtown should include some green space that's open to everyone. In a crowded city, even a small garden can give people a comfortable place to rest. An office building near my station has a courtyard with trees and benches. At lunchtime, office workers eat there, and in the afternoon, older residents stop to chat on their way home from the market. The trees also provide shade in the summer. I'd love to see more buildings offer a space like that.",

  'Students should have a part-time job before they graduate from college.':
    'I think a part-time job is valuable for college students, even if they only work during a school break. It teaches them how to communicate with different people and handle responsibility. I spent one summer working at a hotel desk. At first, I felt nervous whenever a guest complained. My supervisor taught me to listen carefully, repeat the problem, and offer a clear solution. By the end of the summer, I could handle most requests on my own. I still use those skills in my current job.',

  'It is better to have a few close friends than a large group of acquaintances.':
    "I'd choose a few close friends. It takes time to build the kind of trust that lets you talk openly about a difficult decision. Last year, I was offered a job in another city. Most people I knew congratulated me, but my closest friend asked how I'd feel about living far from my parents. She knew I helped them every weekend. Our conversation encouraged me to ask the company about working remotely part of the week. That kind of personal advice means a lot to me.",

  'Employers should let employees choose which days they work from home.':
    "I agree, as long as employees coordinate their schedules with the rest of the team. People have different responsibilities, and the best place to work often depends on the day's tasks. For example, I like to be in the office on Tuesdays because that's when my team reviews new designs together. On Wednesdays, I usually write detailed reports, and I can concentrate better at home. Letting me choose helps me get more done. A shared calendar makes it easy for my coworkers to plan meetings with me.",

  'It is more useful to teach children how to cook than how to play a musical instrument.':
    "I'd give cooking priority because children can use it every day and gradually become more independent. My nephew learned how to make vegetable omelets at school. Now he makes breakfast for himself and his younger sister on Saturdays. He also started eating spinach because he liked choosing the ingredients and preparing the dish himself. Playing an instrument can be a wonderful creative activity, but knowing how to prepare a simple, healthy meal is a skill he'll need wherever he lives in the future.",

  'People are more productive when they work on one task at a time.':
    "I agree. Whenever I switch between tasks, I spend time trying to remember where I left off. For instance, I used to answer emails while preparing our weekly financial report. Every time I went back to the spreadsheet, I had to check which numbers I'd already entered. I even counted one payment twice. Now I turn off email notifications for forty minutes and finish the report before opening my inbox. I make fewer mistakes, and I usually have time to answer all my messages before lunch.",

  'A town benefits more from attracting tourists than from attracting new residents.':
    'I disagree because new residents support a town throughout the year. My aunt runs a small restaurant in a coastal town. She used to have plenty of customers in the summer, but she struggled to pay rent during the winter. Then a new apartment complex opened nearby, and several families started coming in for dinner every week. She was able to keep two employees all year. New residents also use local schools and services, which gives the town a reason to keep improving them.',

  'Customer reviews are more useful than expert opinions when choosing a product.':
    "For everyday purchases, I find customer reviews more useful. People often write about small problems they discover after using a product for months. When I was shopping for a backpack, an expert praised one model for being light and waterproof. Then I read several reviews from commuters who said the straps hurt their shoulders when they carried a laptop. Since I take my computer to work every day, that detail mattered to me. I chose a bag with wider straps, and it's been comfortable to carry.",

  'Managers should involve their employees in all major decisions that affect their team.':
    "I agree that employees should have a chance to share their views before a manager makes a major decision. They're familiar with the daily work and can spot practical problems early. Our manager once planned to move our morning meeting to nine o'clock. When she asked for feedback, the customer support team explained that most calls came in between nine and ten. We moved the meeting to ten thirty instead. Customers got faster service, and everyone understood why we had chosen that time.",

  'Moving to a new city is a good way to become more independent.':
    'I think moving to a new city can help people become more independent. When I moved to Daejeon for my first job, I had to find an apartment, compare rental contracts, and set up my own utilities. My parents had always handled those things at home. At first, I called them about every little problem. After a few weeks, I learned where to find reliable information and how to ask local people for advice. Solving those everyday problems gave me confidence to handle bigger decisions on my own.',

  'University students should take at least one class outside their main field each term.':
    "I support taking classes in other fields, but I disagree with requiring one every term. Some semesters are already packed with courses students need to graduate. In my final year, I spent three afternoons a week in a laboratory and used the remaining time to finish a research project. An extra class would have made it hard to do either job well. I'd let students choose when to explore other subjects. I had time for a fascinating history course during my second year, when my schedule was lighter.",

  'Companies should reward teamwork more than individual performance.':
    'I agree because team rewards give people a good reason to help one another. At a store where I worked, salespeople used to earn bonuses based on their own sales. Some employees spent so much time looking for new customers that nobody wanted to train new staff. The manager introduced a larger bonus for reaching a shared monthly goal. Experienced workers started showing new employees how to explain products and answer questions. Within a few months, customers were getting better service, and the whole store was selling more.',

  'The most valuable lessons people learn come from making mistakes.':
    "I agree because the consequences of a mistake can make a lesson hard to forget. I once organized a birthday dinner for twelve friends. I thought I'd reserved a table online, but I had missed the final step on the website. When we arrived, the restaurant was full, and we had to walk around looking for another place. Ever since then, I check for a confirmation message whenever I book anything. That simple habit has saved me trouble with hotels, train tickets, and even meetings at work.",

  'Restaurants should charge extra for food served in disposable containers.':
    "I'd support a small charge if customers had an easy way to avoid it. A separate fee can make people think about how much packaging they use. The salad shop near my office started charging for disposable bowls and began accepting clean containers from customers. I used to throw away a plastic bowl almost every weekday. Now I keep a reusable one at my desk and wash it after lunch. Several coworkers have started doing the same thing. Even a small fee can change a daily habit.",

  'It is better to make detailed plans for the future than to stay open to unexpected opportunities.':
    "I prefer to stay open to unexpected opportunities. A clear goal is helpful, but a detailed plan can make it easy to overlook a better path. In college, I planned to spend my summer studying for an accounting exam. Then a professor invited me to help with a short research project on local businesses. I accepted and discovered that I loved interviewing business owners and analyzing their answers. That experience led to an internship in market research. I'm glad I gave myself room to change direction.",

  'An effective leader must be willing to change an unpopular decision.':
    'I agree that a good leader should be willing to reconsider a decision. People who disagree with it may have information the leader missed. For example, the coach of my running club moved our practice to an earlier hour in the summer. Several members complained because the first bus arrived after practice began. Once the coach heard their concerns, she moved the starting time back by twenty minutes. More people could attend, and we still avoided the hottest part of the day. Listening made her a more effective leader.',

  'Employees should have the right to ignore work messages outside working hours.':
    'I agree that employees should be able to disconnect after work. People need time to rest and give their families their full attention. I used to check work messages throughout dinner because I thought my manager expected an immediate reply. Most questions could easily wait until the next morning. Our team eventually agreed that only the person scheduled to handle emergencies needed to check messages at night. Now I enjoy dinner with my family, sleep better, and arrive at work ready to focus.',

  'Learning to repair everyday objects is an important skill for young adults.':
    'I agree because basic repair skills can save young adults money and help them keep things they like. When I was a student, the strap on my favorite backpack started to come loose. I was about to spend a large part of my monthly allowance on a new bag. Instead, my roommate showed me how to sew the strap back on. The repair took fifteen minutes, and I used that bag for another two years. I also felt proud that I could fix something myself.',

  'A company’s reputation depends more on customer service than on advertising.':
    "I agree. Advertising may get someone to try a product, but the way a company handles problems often determines what customers tell their friends. I once ordered flowers for my mother's birthday, and the delivery went to the wrong address. When I called, the florist apologized and sent a fresh bouquet to her home that afternoon. I was so impressed that I recommended the shop to several coworkers. Years later, I still remember that helpful conversation, even though I can't recall the shop's advertisements.",

  'Cities should limit the number of cars allowed in busy shopping districts.':
    "I agree that cities should limit traffic in crowded shopping areas. Fewer cars give people more space to walk safely and make it easier to explore local stores. The main shopping street in my neighborhood closes to cars on Saturday afternoons. My family can walk side by side, and we often stop at shops we used to hurry past. Cafes even put tables outside. I'd keep access for people who need it and schedule deliveries in the morning so businesses could still receive their supplies.",

  'Students learn more from group projects than from individual assignments.':
    'I agree when everyone has a clear role. A group project gives students a chance to learn from the way other people approach a problem. In a science class, my group had to measure water quality at a nearby stream. I knew how to collect samples, but I struggled to explain the results. A classmate showed me how to make a graph that revealed a clear pattern. In return, I taught her how to label the samples correctly. We both finished the project with a new skill.',

  'People should choose a hobby that is completely different from their work.':
    'I agree because a different kind of activity can give your mind a real break. I spend most of my workday sitting at a computer and checking small details in documents. A year ago, I joined a weekend hiking club. On the trail, I pay attention to the weather, the trees, and the people walking with me. I get exercise and meet people whose jobs are very different from mine. By the time I return to my desk on Monday, I feel refreshed and ready to concentrate.',

  'Local stores should have one day each week when they stay open late.':
    "I support the idea of one late shopping night each week. Many people get home from work just as neighborhood stores are closing. Last month, I wanted to buy a birthday present from a local bookstore, but I couldn't get there before six on a weekday. I ended up ordering online. If the store stayed open until nine on Thursdays, I'd make a point of visiting after dinner. A regular evening schedule would be easy for customers to remember and could bring local businesses more sales.",

  'When choosing a new job, which matters more to you, an interesting position or a short commute?':
    "I'd choose an interesting position, even if it took a little longer to get to work. I spend most of my waking hours at my job, so I want to enjoy what I do and keep learning. My previous office was ten minutes from home, but I spent all day entering the same kind of information into a database. Now I take a thirty-minute train ride to a job where I design training courses. I look forward to meeting new people and finding better ways to teach each lesson.",

  'Some people prefer learning a skill from a teacher. Others prefer to learn through practice on their own. Which do you prefer?':
    'I prefer learning from a teacher because I get immediate feedback and a clear idea of what to practice next. When I first tried to learn how to swim on my own, I got tired after just one lap. I watched several videos and practiced for weeks without much progress. During my first lesson, an instructor noticed that I was holding my breath underwater. She gave me a simple breathing exercise, and soon I could swim several laps comfortably. Her advice saved me a lot of time and frustration.',

  'Your town has money for either a new sports center or a new public library. Which project would you support?':
    "I'd support a new public library. My town already has outdoor courts and a community gym, but the nearest library is a forty-minute bus ride away. A local library would give students a quiet place to study after school and provide free internet access for people looking for jobs. My neighbor, for example, shares a small apartment with three siblings and often pays to study at a cafe. A library within walking distance would save her money and give her access to books she needs for class.",

  'Would you prefer to work for a manager who gives detailed instructions or one who lets you decide how to complete a task?':
    "I'd prefer a manager who lets me decide how to complete a task. Having that freedom encourages me to look for more efficient ways to work. At my last job, my manager asked me to prepare a weekly summary of customer requests. She explained what information she needed and let me choose the format. I built a simple spreadsheet that counted each type of request automatically. It saved me an hour every Friday, and my coworkers started using it too. I enjoy having room to test my own ideas.",

  'When planning a vacation, do you prefer to spend most of your budget on comfortable accommodations or on activities?':
    "I'd spend most of my vacation budget on activities. I usually leave my room early in the morning and come back after dinner, so a clean, quiet place to sleep is enough for me. On my last trip to Jeju, I stayed in a small guesthouse and used the money I saved to take a kayaking lesson. We paddled along the coast and saw fish swimming below us in the clear water. That's the part of the trip I still talk about with my friends.",

  'Some people prefer a fixed daily routine. Others enjoy trying something new every day. Which approach do you prefer?':
    "I prefer a fixed daily routine because it helps me make time for things that matter to me. I used to plan to study English whenever I had a free moment, but I often reached the end of the day without practicing. Now I get up at seven, make coffee, and spend twenty minutes answering questions out loud before breakfast. I hardly have to think about getting started. Knowing when I'll finish my regular tasks also makes it easier to arrange dinner with friends or plan a relaxing evening.",

  'A company wants to improve employee satisfaction. Should it offer longer vacations or shorter working days?':
    "I'd recommend shorter working days because employees would feel the benefit throughout the year. An extra hour in the evening could make it easier to exercise, prepare dinner, or spend time with family. Last summer, my office closed an hour earlier for a month. I could pick up my daughter from school and take her to the playground before dinner. We both looked forward to that time together. A longer vacation would be enjoyable, but I'd appreciate having a little more time with her every day.",

  'Would you prefer to live in a neighborhood with excellent public transportation or one with many shops within walking distance?':
    "I'd choose a neighborhood with excellent public transportation. I travel across the city for work five days a week, while I only buy groceries once or twice a week. In my old apartment, I lived near a shopping street, but getting to work required two buses and took over an hour. Now I live near a subway station, and a direct train gets me to the office in twenty-five minutes. I can also visit my parents across town on weekends without worrying about traffic or parking.",

  'Which of the following qualities is most important in a good teacher: patience, creativity, or a sense of humor?':
    "I think patience is the most important quality in a teacher. Students learn at different speeds, and they need to feel comfortable asking questions when they're confused. I struggled with fractions in elementary school. My teacher explained the same problem several times and then used a piece of paper folded into equal parts to show me what the numbers meant. She never made me feel embarrassed about needing extra help. After that, I became much more willing to raise my hand, even in other classes.",

  'Which would do the most to help a new employee adjust: a mentor, a training course, or regular meetings with a manager?':
    "I'd choose a mentor because new employees have lots of small questions that come up during the workday. A coworker who knows the job can answer those questions right when they matter. During my first week at a publishing company, I had trouble finding the latest version of a document. My mentor showed me how the team named files and introduced me to the editor responsible for updates. That quick conversation helped me finish my first assignment on time and made me feel like part of the team.",

  'Which factor most influences your decision to return to a restaurant: the price, the quality of the food, or the service?':
    "The quality of the food matters most to me. I want to look forward to a particular dish and know it will taste just as good as I remember. There's a small noodle shop near my office where I sometimes have to wait twenty minutes for a seat. The owner makes fresh noodles every morning, and the broth has a rich flavor I haven't found anywhere else. A cheaper restaurant opened next door last year, but I still go back to my favorite place almost every Friday.",

  'Which skill should schools emphasize more: public speaking, writing, or solving problems as a team?':
    "I'd put more emphasis on solving problems as a team. In most workplaces, people need to share information, listen to different ideas, and agree on a solution. Schools can give students a chance to practice those skills early. For example, my class once had to find a way to reduce food waste in the cafeteria. Some students interviewed the kitchen staff, while others surveyed classmates. Together, we suggested offering smaller portions with free second servings. The project taught us how to combine different kinds of information into a practical plan.",

  'Which would be the best way to celebrate a successful project at work: a team dinner, a bonus, or an extra day off?':
    "I'd choose an extra day off, especially after a demanding project. People often put their personal plans on hold when they're working toward a deadline, and a free day gives them a chance to catch up. Last year, my team spent several weekends preparing for a product launch. Our manager gave us each a day off afterward and let us choose the date. I went on a short trip with my parents, and a coworker attended his son's school concert. We came back feeling rested and appreciated.",

  'Which would make your city a better place to live: cleaner streets, lower housing costs, or more cultural events?':
    "I think lower housing costs would make the biggest difference in my city. Rent takes up a large share of many people's income, especially for young workers. A friend of mine recently moved far from her office because she couldn't afford to renew her lease. Now she spends almost three hours a day commuting and has little time to see friends during the week. More affordable apartments near workplaces would help people like her save time and money. They'd also have more freedom to enjoy what the city offers.",

  'Which is the best way for a small business to find new customers: online advertising, free samples, or personal recommendations?':
    'I think personal recommendations work best for a small business. People tend to trust someone who has actually used a service, and a recommendation costs the business very little. When I moved to a new neighborhood, I needed a place to have a suit altered. A coworker showed me a jacket a local tailor had adjusted for her and told me how quickly he finished the job. I went there the next day. I was so happy with the result that I later recommended the same tailor to my brother.',

  'Which is most important for success in a long-term project: careful planning, regular feedback, or enthusiasm for the work?':
    "I'd choose regular feedback because it helps a team catch problems before they become expensive to fix. Last year, I helped develop a six-month English course for new employees. Every two weeks, we invited a few learners to try a lesson and tell us what they found difficult. We quickly learned that the listening exercises were too fast for beginners. We adjusted the recordings before we produced the rest of the course. Those short conversations saved us weeks of work and made the final lessons much more useful.",
}

export const legacyOpinionSamples = new Map(
  opinions.map((text) => {
    const prompt = text.split('\n\n').at(-2)
    return [text, responses[prompt]]
  }),
)
