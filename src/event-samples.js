import { events } from './content.js'

// Match V5 tables by title so reordering them cannot change their answers.
// Q8, Q9 and Q10 follow the order of the prompts on each event.
const answers = {
  'Green Office Forum': [
    'The forum will take place in Suite 204 at Haven Hall. The welcome breakfast starts at 9:00 AM.',
    'Actually, the $35 admission fee covers breakfast. If you’d like lunch as well, it costs an extra $10.',
    'Leo Tran is giving two talks. The first one, Saving Water, starts at 9:30 AM. He’ll be back at 2:30 PM to talk about cutting energy costs.',
  ],
  'Clay Studio Open Day': [
    'The wheel throwing class starts at 10:00 AM. It costs $18, including all the materials you’ll need.',
    'There’s been a change. The tile painting class has moved from Studio A to Studio C. It starts at 11:30 AM.',
    'You have two options. There’s a free tour of the studio at 1:00 PM. Then, at 4:00 PM, you can attend a talk by an artist, also free of charge.',
  ],
  'Interview Schedule · Elm Software': [
    'The interviews are being held in Room 502 at the main office. Each interview will last 30 minutes.',
    'No, there’s no need to meet her in the lobby. Ivy Lee will join her interview by video at 1:30 PM.',
    'You’ll be interviewing two candidates for the developer position. Your first interview is with Vic Watts at 10:15 AM. Later, you’ll meet Noah West at 2:15 PM. Both interviews will be in person.',
  ],
  'Boston Sales Trip · Helen Grant': [
    'You’re on Flight 812. It’s scheduled to land at Logan Airport in Boston at 8:10 AM.',
    'No, you won’t need a rental car. Transportation from the airport has already been arranged for you.',
    'Your first meeting is with Carl Nash at the Hill Office at 9:30 AM. In the afternoon, you’ll go to the Bay Office to meet Nina Reed at 2:00 PM.',
  ],
  'Summer Sounds': [
    'The concert will be held at the Orchard Park Stage. You can enter when the gates open at 3:00 PM.',
    'No, she can get in for free. Children under the age of twelve don’t need to buy a ticket.',
    'There are two jazz bands on the program. River Crew will take the stage at 5:00 PM. After the piano solo, you can catch Late Train at 7:30 PM.',
  ],
  'Fresh Produce Trade Show': [
    'The trade show opens at 10:00 AM and closes at 6:00 PM. You can register at the entrance.',
    'Unfortunately, Sea Ridge, the herb supplier listed at booth B5, has withdrawn from the show. They won’t be there.',
    'Two exhibitors are showing honey. You’ll find Fair Fields at booth A3. The other supplier is Bee Garden, and you can visit them at booth C1.',
  ],
  'New Member Swim Lessons': [
    'Each swimming lesson at Briar Pool lasts 50 minutes, and the price is $22 per lesson.',
    'Yes, that’s right. The lockers are free to use. Just remember to bring your own towel.',
    'I’d recommend one of the two beginner classes. Dan Hall teaches the morning lesson at 8:00 AM. If you prefer an afternoon lesson, Jo King teaches the other beginner class at 2:00 PM.',
  ],
  'Heritage District Walking Tours': [
    'We’ll meet at the information desk in Maple Square. The regular price for an adult is $16.',
    'No, a group of four can join without a reservation. Only groups of six or more need to book in advance.',
    'The Old Town tour leaves twice a day. The morning tour departs at 10:30 AM, and the afternoon tour leaves at 2:00 PM. Either way, the tour takes two hours.',
  ],
  'Launch Day Checklist': [
    'The reporters should arrive at 9:15 AM. Kevin Page will be in the showroom to welcome them.',
    'Actually, the press interviews have been moved to the rooftop lounge. You should set up your camera there.',
    'Olivia Yu has two tasks on launch day. At 8:30 AM, she’ll test the projector in the showroom. Then, at 1:30 PM, she’ll send out the photos.',
  ],
  'West End Film Day': [
    'A ticket for a single film costs $10. If you’d like a day pass, that will be $26.',
    'No, only one film has a discussion with the director. It takes place after the screening of The Bridge.',
    'Tower Cinema is showing two comedies. The first one is Lucky Cat, which starts at 12:15 PM. Later in the day, you can see Second Chance at 5:00 PM.',
  ],
  'Home Baking Workshops': [
    'The rye bread workshop starts at 1:30 PM. It’s designed for people with intermediate baking skills.',
    'Actually, there’s a discount for taking two classes. One session is $30, but the two together will cost you $50.',
    'There are two workshops for beginners. Your sister could learn to make oat cookies at 11:00 AM or try the lemon cake class at 3:00 PM. The ingredients are provided, but she’ll need an apron.',
  ],
  'Campus Shuttle · Special Service': [
    'Go to Exit 4 at Union Station. The first shuttle leaves for Science Hall at 7:45 AM.',
    'I’m afraid you’ll need a campus ID to ride for free. You can buy a guest ticket at the station for $4.',
    'You have two direct buses to the law school. The first leaves at 8:20 AM and arrives at 8:50 AM. The later bus leaves at 10:30 AM and gets you there at 11:00 AM.',
  ],
  'Library Volunteer Orientation': [
    'Check-in starts at 9:00 AM in the lobby. Please show the staff a photo ID when you arrive.',
    'There is a lunch break from noon to 1:00 PM, but the library asks volunteers to bring their own lunch.',
    'Room 3 will be used for two sessions. The first is about sorting books and starts at 10:00 AM. The second covers how to use the library catalog and begins at 11:15 AM.',
  ],
  'Neighborhood Repair Clinic': [
    'The clinic is at Lakewood Community Hall. You’ll need to check in by 4:30 PM, half an hour before closing.',
    'That’s only partly true. The volunteers don’t charge for labor, but you’ll need to pay for any replacement parts.',
    'Nora Park is responsible for two kinds of repairs. You can work with her on lamps at Station 2. If you’d like to help her repair small fans, go to Station 4.',
  ],
  'Winter Book Fair': [
    'The first event begins at 9:45 AM. Ray Powell will open the fair with a reading.',
    'Actually, you need to book the workshop in advance. It costs $12 in addition to the regular admission fee.',
    'There are two book signings. Ella Yu will sign books at 11:00 AM, and Amy Finch will do so at 2:00 PM. Both signings are included in the fair admission fee.',
  ],
  'Riverside Charity Run': [
    'You can pick up your race numbers at the north gate of Hill Park starting at 6:30 AM.',
    'I’m sorry, but the ten-kilometer run has already sold out. You won’t be able to register for it today.',
    'Two events start after ten. The family walk begins at 10:30 AM and costs $10 to enter. The children’s dash starts at 11:15 AM, and there’s no entry fee for that one.',
  ],
  'Recruiting Visits': [
    'The in-person presentations are in Hall B at the Crown College Career Center. Each one lasts 40 minutes.',
    'The time is right, but Dawn Media is presenting online only. You can join the presentation online at 10:00 AM.',
    'Two companies in finance will give presentations. Clear Ledger is scheduled for 9:10 AM, and North Bank will present at 11:15 AM. You can attend both in person in Hall B.',
  ],
  'Coastal Rail Excursion': [
    'The excursion begins at East Port Station. A round-trip ticket on a local train costs $28.',
    'No, the $42 covers the round trip on the express train. You can buy lunch separately on board.',
    'Express A leaves East Port Station at 7:30 AM and returns at 3:00 PM. If you prefer a later departure, Express B leaves at 10:45 AM and gets back at 6:00 PM.',
  ],
  'Product Photography Courses': [
    'The editing course starts at 11:30 AM at Lightbox Studio. It costs $35 for the one-hour session.',
    'No, you don’t need to bring a camera. The studio provides the equipment for the portrait class.',
    'You can take the smartphone class at 9:00 AM or at 2:00 PM. Both sessions last an hour and cost $25 each. Whichever time you choose, please bring your own phone.',
  ],
  'Conference Room Reservations': [
    'The Operations team is meeting in the Oak room on the eighth floor of Marble Tower. The reservation is for one hour.',
    'Yes, Maple is available at 11:00 AM. The Finance team originally booked that time, but they’ve canceled their reservation.',
    'Sales has booked Pine at 10:00 AM and Oak at 1:30 PM. Both meetings last an hour. If you need a video screen, use the morning booking because only Pine has one.',
  ],
  'City Garden Sale': [
    'The sale will take place at the West Greenhouse. It starts at 8:00 AM and ends at noon.',
    'I’m afraid one rose costs only $15. You need to spend at least $20 to get a free pot.',
    'I’d suggest either a fern or a hosta for your balcony. Both can grow in the shade. A fern costs $7, and a hosta costs a little more at $9.',
  ],
  'Innovation Awards Dinner': [
    'Dinner will be served at 6:15 PM in the ballroom of the Grand Oak Hotel.',
    'Yes, a vegetarian meal is available. Just make sure you request it when you book your seat.',
    'There are two awards to cover in the ballroom. At 7:15 PM, Ian Wells will present the Design Award. Half an hour later, at 7:45 PM, June Cole will present the Service Award.',
  ],
  'Art Museum Group Visits': [
    'The Travel Club is scheduled to arrive at 11:00 AM. The guided visit will last 45 minutes.',
    'Actually, school groups meet at the garden gate. Your guide, Marion Reed, will meet the Clayton School students there at 1:00 PM.',
    'Marco Silva is leading two tours. He’ll show Beacon School around at 9:45 AM, starting at the garden gate. At 2:15 PM, he’ll meet the Arts Society at the front desk for their tour.',
  ],
  'Community Market · Vendor Briefing': [
    'The market in Central Square opens to the public at 9:00 AM and closes at 3:00 PM.',
    'We’ll provide tables for the vendors, but everyone needs to bring their own chairs.',
    'You’ll need to visit two zones. The jewelry vendors start setting up in Zone D at 8:00 AM. Then, at 8:15 AM, you should go to Zone E to meet the textile vendors.',
  ],
  'Chef Exchange Program': [
    'Admission to the demonstrations is free. You just need to register for the program to attend.',
    'Unfortunately, Peter Bell’s appearance has been canceled, so the seafood pasta demonstration at 1:15 PM won’t take place.',
    'Chef Jin Choi has two demonstrations scheduled. At 10:30 AM, the chef will show you how to make rice rolls. Then, at 4:15 PM, you can learn to make pear tea. Samples will be available after each session.',
  ],
  'Community Radio Schedule': [
    'Dan Hughes is the guest on Market Update. The show starts at 12:30 PM and will be streamed live.',
    'I’m afraid Jazz Hour is a one-time broadcast. You’ll need to listen live at 7:30 PM because there won’t be a replay.',
    'The morning edition of Local Voices airs at 8:15 AM with Amy Baker as the guest. The afternoon edition starts at 4:00 PM and features Chen Lee as the guest.',
  ],
  'Harbor Kayak Rentals': [
    'You can rent a kayak at the rental desk on Pier 3. We close at 6:00 PM.',
    'Actually, a half-day rental gives you four hours on the water. We also offer rentals by the hour.',
    'You can rent a double kayak for one hour for $20. If you’d like more time, a half-day rental gives you four hours for $45. Both options include paddles and life jackets for the two of you.',
  ],
  'School Fundraiser Deliveries': [
    'Hill Farm is scheduled to deliver 40 apples to the Miller School loading area at 10:15 AM.',
    'There’s been a change to that delivery. Page Press will bring the posters at 3:00 PM instead of 1:30 PM.',
    'Star Hire is making two deliveries in the morning. The first order is for 20 chairs, which should arrive at 8:00 AM. The second order is for five tables, due at 11:00 AM.',
  ],
  'Downtown Hotel · Meeting Packages': [
    'The daily rate for the Iris room is $110. The room can accommodate up to twelve people.',
    'No, you won’t have to pay extra. Both coffee and tea are included in the daily room rate.',
    'For fifty guests, you have two choices. The Jasmine room holds up to sixty people and costs $410 per day. The Orchid room has space for ninety people and costs $560 per day.',
  ],
  'Sports Club Trial Day': [
    'The cycling class starts at 9:15 AM in Studio 1. It will last 40 minutes.',
    'Actually, all the trial classes are free. You won’t have to pay anything to try one.',
    'There’s a morning yoga class at 8:00 AM in Studio 2. The afternoon yoga class starts at 3:30 PM in the garden. If it rains, go to Studio 3 for the afternoon class.',
  ],
  'Freelance Career Panel': [
    'The panel takes place at Union Hall on the East Campus. Students can attend free of charge.',
    'Each speaker will give a 25-minute talk. The remaining ten minutes are set aside for questions from the audience.',
    'Two translators will be speaking on the panel. Amy Stone will give her talk at 10:40 AM. The second translator, Min Park, will speak at 1:00 PM. You can ask questions after each talk.',
  ],
  'Home Energy Checkups': [
    'Jo Nash is assigned to the visit at 32 Ridge Lane. The checkup should take one hour.',
    'There’s been a change of plans. The noon appointment at 18 Mill Road has been postponed until next month.',
    'Tom Grant has two appointments. The first is at 14 Mill Road at 9:00 AM. In the afternoon, you’ll need to drive him to 5 Bay Street for a 1:30 PM appointment.',
  ],
  'Student Design Contest': [
    'The presentations will be held in Studio Hall on the main campus. Each team has 20 minutes to present its project.',
    'No, if it rains, the award ceremony will move from the courtyard to Studio Hall. It’s scheduled for 3:00 PM.',
    'East College will present two projects. At 9:20 AM, the students will show their solar lamp. They’ll return at 1:00 PM to present their second product, a desk organizer.',
  ],
  'Airport Transfer Desk': [
    'Go to Door 7 in Terminal 2. Each passenger can bring up to two bags at no extra charge.',
    'The fare to Grand Mall is $14, but the driver only accepts cards. You can’t pay in cash.',
    'There are two transfers to the River Hotel. The first pickup is at 2:15 PM, and the second is at 5:00 PM. The fare is $18 for either ride. Please pay the driver by card.',
  ],
  'Bird Photography Walks': [
    'Please arrive at the visitor center 15 minutes before departure. The walk itself will last 90 minutes.',
    'I’m sorry, but the intermediate group is already full. We can’t take any more registrations for that walk.',
    'Your friend can choose between two beginner walks. Jin Tan leads the morning walk, which leaves at 8:30 AM. Maya Hall leads the afternoon walk, which leaves at 2:00 PM. Please arrive 15 minutes early.',
  ],
}

export const eventSamples = events.map(({ title }) => answers[title])
