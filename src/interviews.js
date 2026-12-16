// Each set of four interviews uses every prompt once. Shifting Q6 and Q7
// independently covers the full 4 × 4 × 4 product within the same topic.
function survey(id, topic, q5, q6, q7) {
  const items = []
  for (let a = 0; a < q6.length; a++) {
    for (let b = 0; b < q7.length; b++) {
      q5.forEach((question, i) => {
        items.push([question, q6[(i + a) % q6.length], q7[(i + b) % q7.length]])
      })
    }
  }
  return { id: 'survey-' + id, topic, items }
}

export const interviewGroups = [
  survey(
    'pets',
    'caring for pets',
    [
      'What kind of pet would you like to have, and why?',
      'How much time could you spend looking after a pet each day?',
      'Where in your neighborhood could someone take a dog for a walk?',
      'When did you last spend time with a pet, and whose pet was it?',
    ],
    [
      'Would you ever look after a friend’s pet for a weekend? Why or why not?',
      'Where would you go for advice about feeding a pet?',
      'Do you think it is a good idea to take pets on vacation? Why?',
      'Would you buy pet supplies online or at a local store?',
    ],
    [
      'A friend is considering getting a dog for the first time. What should your friend think about before making a decision?',
      'Should apartment buildings provide a separate outdoor area for pets? Give reasons for your opinion.',
      'What are some benefits of having children help care for a family pet? Give specific examples.',
      'Some companies allow employees to bring pets to work. Would you like to work at one of these companies? Why or why not?',
    ],
  ),
  survey(
    'rail',
    'traveling by train',
    [
      'When was your last train trip, and where did you go?',
      'How do you get to the nearest train station from your home?',
      'How often do you travel by train, and who usually goes with you?',
      'What city would you like to visit by train, and when would you go?',
    ],
    [
      'What do you usually do to pass the time on a train?',
      'Would you pay extra for a window seat on a train? Why or why not?',
      'How far in advance would you buy train tickets for a holiday weekend?',
      'Would you prefer to buy a train ticket from a machine or from a ticket agent?',
    ],
    [
      'A train station in your area has space for one new business. What type of business would you recommend, and why?',
      'Would you prefer a direct train that takes four hours or a three-hour trip with one transfer? Explain your choice.',
      'What could a railway company do to make long train rides more pleasant for families with young children?',
      'A railway company is considering a new overnight train service between major cities. Would you use this service? Give reasons for your answer.',
    ],
  ),
  survey(
    'hotels',
    'staying at hotels',
    [
      'When did you last stay at a hotel, and how many nights did you spend there?',
      'How often do you stay in hotels, and for what reasons?',
      'What type of view would you like from a hotel room, and why?',
      'In which city would you like to spend a weekend at a hotel?',
    ],
    [
      'Would you rather check in at a hotel using a phone or talk to someone at the front desk?',
      'What is the first thing you check when you enter a hotel room?',
      'Do you usually ask hotel staff for restaurant recommendations? Why or why not?',
      'Would you pay more to stay on a higher floor of a hotel?',
    ],
    [
      'When choosing a hotel for a business trip, would a location near the airport or one near the city center be better? Why?',
      'What amenities could a hotel offer to attract guests who plan to stay for several weeks? Give examples.',
      'How much importance would you give to online reviews when choosing a hotel in an unfamiliar city? Explain your answer.',
      'A hotel offers guests either free breakfast or a late checkout. Which option would you choose, and why?',
    ],
  ),
  survey(
    'restaurants',
    'dining out',
    [
      'When did you last eat at a restaurant, and what did you order?',
      'How often do you go out for dinner, and who usually joins you?',
      'What type of restaurant is most popular in your neighborhood?',
      'What time do people in your area usually go out for dinner on weekends?',
    ],
    [
      'Do you like to look at a restaurant’s menu before you visit? Why or why not?',
      'How long would you wait for a table at a popular restaurant?',
      'Would you prefer to sit indoors or outdoors at a restaurant on a warm day?',
      'How do you feel about sharing several dishes at a restaurant?',
    ],
    [
      'What makes a restaurant a good place for a large family gathering? Give specific examples.',
      'Would you prefer a restaurant that changes its menu every week or one that always serves the same dishes? Explain your preference.',
      'A small restaurant wants to attract more people during lunch hours on weekdays. What changes would you suggest, and why?',
      'If a new restaurant opened near your home, what would persuade you to try it? Give reasons for your answer.',
    ],
  ),
  survey(
    'rewards',
    'store rewards programs',
    [
      'What kinds of stores in your area offer rewards to regular customers?',
      'How often do you collect points when you shop, and at which stores?',
      'When did someone last offer you a store membership, and where were you?',
      'What kind of reward would you like to receive after making ten purchases?',
    ],
    [
      'Would you carry a separate rewards card if a store did not have a mobile app?',
      'How would you like stores to remind you that your points are about to expire?',
      'Would you share your birthday with a store to get a special discount?',
      'Do you prefer to save up reward points or use them as soon as possible?',
    ],
    [
      'Would you shop at a more expensive store if it offered a better rewards program? Explain your decision.',
      'A bookstore is starting a rewards program. Besides discounts, what benefits could it offer to keep readers coming back?',
      'Some stores charge an annual membership fee. What benefits would make you willing to pay that fee? Give examples.',
      'Would you prefer a rewards program for one large store or a shared program for several small businesses? Why?',
    ],
  ),
  survey(
    'plants',
    'growing plants at home',
    [
      'Where in your home could you grow a plant, and how much sunlight does that spot get?',
      'What kind of plant would you like to grow, and why?',
      'Where could you buy a houseplant near your home?',
      'How many plants do you have at home, if any, and who takes care of them?',
    ],
    [
      'Would you rather grow herbs from seeds or buy small plants?',
      'How would you remember when to water a plant?',
      'Would a houseplant make a good gift for a new neighbor? Why or why not?',
      'Who would you ask for help if a plant started losing its leaves?',
    ],
    [
      'What are the advantages of growing vegetables at home, even if you only have a small balcony?',
      'Would you attend a weekend workshop on indoor gardening? Describe what you would like to learn or why you would skip it.',
      'Some people rent plants for their homes and pay a monthly fee for care. Would you use this service? Why or why not?',
      'What could a garden center do to help beginners succeed with their first houseplants? Give specific suggestions.',
    ],
  ),
  survey(
    'weather',
    'weather forecasts',
    [
      'How often do you check the weather forecast, and when do you usually check it?',
      'What is the weather like in your area today, and is it typical for this season?',
      'Where did you get your most recent weather forecast?',
      'Which season has the most unpredictable weather where you live?',
    ],
    [
      'What is one thing you carry when the forecast says it might rain?',
      'Do you check the weather in places where friends or relatives live? Why or why not?',
      'How many days ahead do you usually look when checking a weather forecast?',
      'Would you rather see a weather map or read a short summary of the forecast?',
    ],
    [
      'How could a local weather report be more useful to people who spend most of their day outdoors? Give examples.',
      'If the forecast predicted a chance of rain on the day of an outdoor event, how would you decide whether to attend?',
      'Would you want weather alerts sent to your phone even when you are on vacation? Explain your preference.',
      'Describe a situation in which an accurate weather forecast could save a person time or money. Give specific details.',
    ],
  ),
  survey(
    'volunteers',
    'volunteering in the community',
    [
      'What kind of volunteer work would you like to try, and where could you do it?',
      'How much time could you spend volunteering in a typical month?',
      'What skill could you share as a volunteer, and who might benefit from it?',
      'Which day of the week would be best for you to volunteer, and why?',
    ],
    [
      'Would you prefer to volunteer with friends or meet new people? Why?',
      'Where would you look for a list of local volunteer opportunities?',
      'Would you travel to another town for a one-day volunteer project?',
      'Do you think volunteers should receive a free meal during a long shift?',
    ],
    [
      'How could a community organization encourage volunteers to return after their first visit? Give specific suggestions.',
      'Should companies give employees paid time off to do volunteer work? Give reasons for your opinion.',
      'What are the advantages of volunteering regularly for the same organization instead of joining different events each month?',
      'A school wants to introduce students to volunteer work. What kind of project would be a good starting point, and why?',
    ],
  ),
  survey(
    'sports',
    'attending sporting events',
    [
      'Which sport would you most like to watch in person, and with whom?',
      'How far is the nearest sports stadium from your home, and how would you get there?',
      'When did you last watch a sports competition, and where did you watch it?',
      'What kinds of sporting events take place in your city?',
    ],
    [
      'How early would you arrive at a stadium before a game?',
      'Would you wear a team jersey to a sporting event? Why or why not?',
      'Where would you look for tickets to a sold-out game?',
      'Would you buy food at a stadium or eat before the game?',
    ],
    [
      'What could a stadium do to make attending a game more enjoyable for people who are new to the sport?',
      'Would you rather attend one championship game or several regular games for the same total price? Explain your choice.',
      'What are the benefits of watching a sporting event in person compared with watching it on television?',
      'A local sports team wants to attract more families to its games. What special activities would you suggest, and why?',
    ],
  ),
  survey(
    'haircuts',
    'visiting hair salons',
    [
      'When did you last get a haircut, and where did you go?',
      'How often do you get your hair cut, and how long does it usually take?',
      'How many hair salons are near your home, and when are they busiest?',
      'What time of day would you choose for a hair appointment, and why?',
    ],
    [
      'Would you show a stylist a photograph when asking for a new haircut?',
      'Do you enjoy talking with a stylist while getting a haircut? Why or why not?',
      'How would you prefer to make an appointment at a hair salon?',
      'Would you buy hair products recommended by a stylist? Why or why not?',
    ],
    [
      'If your favorite hairstylist moved to a salon across town, would you keep going to that stylist? Explain your decision.',
      'What information would help you choose a hair salon after moving to a new city? Give examples.',
      'Some hair salons offer lower prices for services provided by students in training. Would you try such a service? Why or why not?',
      'A hair salon has extra space near its entrance. How could it use the space to improve the customer experience?',
    ],
  ),
  survey(
    'payments',
    'paying for everyday purchases',
    [
      'What was the last thing you paid for, and how did you pay for it?',
      'How often do you use cash, and what do you usually buy with it?',
      'Where is the closest cash machine to your home, and how often do you use it?',
      'What payment methods do most small shops in your area accept?',
    ],
    [
      'Do you usually keep receipts after paying for things? Why or why not?',
      'Would you pay with a watch if your bank offered that option?',
      'How do you prefer to split the bill when eating with friends?',
      'Would you feel comfortable leaving home with only one payment card?',
    ],
    [
      'Some stores no longer accept cash. How do you think this change affects customers? Give specific examples.',
      'Would a small discount encourage you to start using a new payment method? Explain what you would consider.',
      'What are the advantages of paying with a phone when traveling in a different country?',
      'A school wants to teach children how to handle money. Should they practice paying with cash or with a prepaid card? Explain your choice.',
    ],
  ),
  survey(
    'decor',
    'decorating a home',
    [
      'What color are the walls in your room, and who chose that color?',
      'Which room in your home would you like to redecorate first, and why?',
      'What is one decoration you have at home, and where did you get it?',
      'Where in your neighborhood can people shop for home decorations?',
    ],
    [
      'Do you change the decorations in your home for holidays?',
      'Would you prefer a large mirror or a painting on a living room wall?',
      'Whose opinion would you ask for when choosing curtains for a room?',
      'Would you make a decoration by hand for your home? Why or why not?',
    ],
    [
      'How could a person make a small room look more spacious without spending much money? Give specific ideas.',
      'Would you hire a professional to help decorate a new apartment if the service were affordable? Why or why not?',
      'Two people sharing an apartment have very different tastes. How should they decide how to decorate the living room?',
      'Is it better to decorate an entire home before moving in or to make changes gradually? Explain your opinion.',
    ],
  ),
  survey(
    'school-meals',
    'school lunches',
    [
      'Where did you usually eat lunch in school, and who sat with you?',
      'What was your favorite school lunch, and how often was it served?',
      'How long was your lunch break at school, and when did it start?',
      'What kinds of drinks were available at lunchtime when you were in school?',
    ],
    [
      'Would you prefer to bring lunch from home or eat a meal prepared at school?',
      'How often should a school cafeteria introduce a new dish?',
      'Should students be able to eat lunch outside the school building in good weather?',
      'Would you have liked to help serve lunch to other students at school?',
    ],
    [
      'What could a school cafeteria do to reduce the amount of food students leave on their plates? Give examples.',
      'Should students have a say in planning school lunch menus? Explain how this might affect their eating habits.',
      'What are some benefits of serving traditional dishes from different countries at school lunches?',
      'A school can spend its extra budget on better lunch ingredients or more comfortable cafeteria seating. Which would you recommend, and why?',
    ],
  ),
  survey(
    'presentations',
    'giving presentations',
    [
      'When did you last give a presentation, and what was it about?',
      'What topic could you give a short speech about without much preparation?',
      'How often do you speak in front of groups, and how large are they?',
      'Where would you practice a presentation, and who could listen to you?',
    ],
    [
      'Do you prefer using slides or a whiteboard during a presentation?',
      'What do you do to feel less nervous before a speech?',
      'Would you find it useful to watch a recording of yourself giving a presentation?',
      'Do you prefer to answer questions during a talk or at the end?',
    ],
    [
      'How can a speaker keep an audience interested during a presentation about a complicated subject? Give specific suggestions.',
      'Would you rather give a presentation on your own or share the speaking time with a partner? Explain your choice.',
      'Should schools give students more opportunities to make speeches in front of their classmates? Why or why not?',
      'What changes would you make when giving a presentation online instead of in a meeting room? Explain your reasons.',
    ],
  ),
  survey(
    'board-games',
    'playing board games',
    [
      'What board game did you first learn to play, and who taught you?',
      'How often do you play board games, and where do you play?',
      'What board game would you like to learn, and why?',
      'Where could you buy or borrow a board game in your area?',
    ],
    [
      'Do you enjoy board games that involve rolling dice? Why or why not?',
      'How much time would you like a single round of a board game to take?',
      'Would you rather read the rules of a board game or watch someone play it?',
      'How many people would you invite to a board game night?',
    ],
    [
      'What makes a board game suitable for a group that includes both adults and young children? Give examples.',
      'Would you rather play a board game in which everyone works together or one in which only one player wins? Explain why.',
      'A local café is considering lending board games to its customers. Do you think this would be a good idea? Why or why not?',
      'How could a teacher use a board game to make a lesson more interesting? Describe a specific example.',
    ],
  ),
  survey(
    'podcasts',
    'listening to podcasts',
    [
      'What topic would interest you in a podcast, and why?',
      'When during a typical day would you have time to listen to a podcast?',
      'What device would you use to listen to a podcast, and where would you use it?',
      'What kinds of podcasts are popular among people you know?',
    ],
    [
      'Would you follow a podcast hosted by a famous athlete?',
      'How long should a single episode of a podcast be?',
      'Would you be interested in a podcast that includes interviews with local residents?',
      'How would you find a new podcast to try?',
    ],
    [
      'Would you prefer a podcast that tells one story over many episodes or one with a different story each week? Explain your answer.',
      'Some podcasts offer extra episodes for a monthly fee. What would make you willing to pay for them?',
      'How could a company use a podcast to help new employees understand its workplace? Give specific examples.',
      'Do you think podcast hosts should provide written copies of their episodes? Give reasons for your opinion.',
    ],
  ),
  survey(
    'snacks',
    'eating snacks',
    [
      'What was the last snack you had, and when did you eat it?',
      'Where do you usually buy snacks, and how often do you go there?',
      'Which snacks were popular when you were a child?',
      'What snack would you take on a long bus ride, and why?',
    ],
    [
      'Do you like to share snacks with other people? Why or why not?',
      'What do you usually drink when you have a snack?',
      'Would you try a new snack if a store offered a free sample?',
      'How important is the amount of sugar in a snack to you?',
    ],
    [
      'An office plans to offer free snacks in its break room. What should it provide to meet different employees’ needs?',
      'Would you prefer to buy snacks in small individual packages or in one large package? Explain your preference.',
      'What could a convenience store do to encourage customers to choose healthier snacks? Give specific examples.',
      'A company wants to sell a traditional snack from your country overseas. Which snack should it choose, and how should it promote it?',
    ],
  ),
  survey(
    'parcels',
    'sending and receiving packages',
    [
      'When did you last receive a package, and what was inside?',
      'Where is the nearest place you can send a package, and how do you get there?',
      'How many packages do you usually receive in a month?',
      'What kinds of things do you send to friends or relatives by mail?',
    ],
    [
      'How would you like to be notified that a package has arrived?',
      'Would you reuse a box when sending a package to someone?',
      'How often do you check the tracking information for a package?',
      'Would you accept a package for a neighbor who was away?',
    ],
    [
      'Would you prefer to collect packages from a secure locker or have them left outside your door? Explain why.',
      'What could delivery companies do to make it easier for people with busy schedules to receive packages?',
      'A friend wants to mail something fragile. What steps would you recommend to make sure the package arrives in good condition?',
      'Would you pay a monthly fee to send an unlimited number of small packages? Describe who might benefit from this service.',
    ],
  ),
]
