// Each topic combines nine activities in groups of five. No pattern is a
// rotation of another, so all 72 programs contain different sets of activities.
const patterns = [
  [0, 1, 2, 3, 4], [1, 5, 3, 0, 2], [7, 0, 2, 1, 3], [4, 1, 0, 6, 2],
  [2, 6, 1, 0, 5], [0, 2, 7, 6, 1], [3, 4, 1, 7, 0], [5, 1, 6, 0, 3],
]
// Question references come from the same rows and policies displayed to the learner.
const dateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric',
})
const staff = [
  'Tina Wu', 'Dan Myers', 'Emma Hall', 'Ben Diaz', 'Grace Kim', 'Alex Reid', 'Vera Fox', 'Ian Cole',
  'Rita Chan', 'Mason Hill', 'Rose Evans', 'Nathan Bell', 'Kate Yu', 'Owen Hart', 'Anna Gomez', 'John Perry',
]
const districts = ['Hillside', 'Maple', 'Riverdale', 'Lakeview', 'Central', 'Westwood', 'Grand', 'Cedar']
const halls = ['Oak Hall', 'Harbor Center', 'Spring Hall', 'Pine Plaza', 'Union Hall', 'Dover House', 'East Center', 'Elm Hall']

function time(minutes) {
  const hour = Math.floor(minutes / 60)
  return (hour % 12 || 12) + ':' + String(minutes % 60).padStart(2, '0') + (hour < 12 ? ' AM' : ' PM')
}

function group(id, title, topics, makeTable) {
  return {
    id, size: patterns.length * topics.length,
    make(index, day) {
      const rotation = index % topics.length
      const session = Math.floor(index / topics.length)
      const style = (rotation + session + id.length) % 8
      const district = districts[(rotation * 3 + session) % 8]
      const offset = (index * 7 + id.length) % staff.length
      const people = Array.from({ length: 5 }, (_, i) => staff[(offset + i) % staff.length])
      const items = patterns[session].map(i => topics[(rotation + i) % topics.length])
      const date = dateFormat.format((day + 7 + (index * 11) % 28) * 86400000)
      return { title, date, ...makeTable({ items, session, style, people, district }) }
    },
  }
}

// Two starts before 10:15, a late morning slot and two starts after lunch.
function timetable(session) {
  const start = 8 * 60 + 15 * (session % 4)
  const afternoon = 13 * 60 + (session >= 4 ? 30 : 0)
  return [start, start + 75, start + 150, afternoon, afternoon + 75].map(time)
}

function seminar(id, title, topics) {
  return group(id, title, topics, ({ items, session, style, people }) => {
    const times = timetable(session)
    const [lead, guest, host] = people
    const speakers = [lead, guest, host, guest, lead]
    const fee = 45 + 5 * session
    const hall = (style + session) % halls.length
    const room = halls[hall]
    const canceled = style % 2 === 0
    const update = canceled
      ? 'Talk canceled: ' + items[2] + '.'
      : 'Online only: ' + items[2] + '.'
    const q8 = [
      [
        `Where will the talk on ${items[0]} take place, and what time does it start?`,
        `The talk on ${items[0]} will take place at ${room}. It’s scheduled to start at ${times[0]}.`,
      ],
      [
        `I’m particularly interested in ${items[1]}. Where is it being held, and who is presenting it?`,
        `You can attend that talk at ${room}. The speaker will be ${guest}.`,
      ],
      [
        `On what date is the talk on ${items[3]} scheduled, and who is the speaker?`,
        `The presentation on ${items[3]} is scheduled for {date}, and ${guest} will be giving the talk.`,
      ],
      [
        `Who is presenting ${items[4]}, and when does the talk start?`,
        `${lead} will give that presentation. It starts at ${times[4]}.`,
      ],
    ]
    const q9 = [
      [
        `I was planning to attend ${items[2]}. Is that session still on the schedule?`,
        `I’m afraid the talk on ${items[2]} has been canceled, so it’s no longer on the schedule.`,
      ],
      [
        `Can I see ${host} speak in person if I arrive at ${times[2]}?`,
        `No, that session will be online only. You can still hear ${host} speak online at ${times[2]}.`,
      ],
      [
        `I was told that lunch costs extra. Is that correct?`,
        `No, lunch is included in the $${fee} registration fee, so you won’t need to pay extra.`,
      ],
      [
        `I heard that the session on ${items[2]} is being offered online. Is that right?`,
        `Yes, that’s right. You can attend ${items[2]} online, but there won’t be an in-person session.`,
      ],
      [
        `Is it true that the talk by ${host} has been called off?`,
        `Yes, I’m afraid so. The talk on ${items[2]} by ${host} has been canceled.`,
      ],
      [
        `My colleague said registration costs $${(fee + 10)}. Is that the current price?`,
        `Actually, the registration fee is $${fee} per person, and that includes lunch.`,
      ],
      [
        `I think the event takes place at ${halls[(hall + 1) % halls.length]}. Is that correct?`,
        `Actually, the event will be held at ${room}. That’s the venue listed on the program.`,
      ],
      [
        `Will I be able to get lunch without paying anything beyond the registration fee?`,
        `Yes, you can. Your $${fee} registration fee already covers the cost of lunch.`,
      ],
    ]
    const q10 = [
      [
        session >= 4
          ? `I was told ${guest} is giving two presentations. Could you tell me about both, including the topics and times?`
          : `Which talks will ${guest} give, and when does each one begin?`,
        `${guest} will give two talks. The first one is on ${items[1]} at ${times[1]}. Later that day, ${guest} will speak about ${items[3]} at ${times[3]}.`,
      ],
      [
        `I’ll get there at noon. What talks can I still attend, when are they, and who will give them?`,
        `You can still attend both afternoon talks. At ${times[3]}, ${guest} will give a talk on ${items[3]}. The last talk of the day is on ${items[4]}. It starts at ${times[4]}, and the speaker is ${lead}.`,
      ],
      [
        `I’m interested in seeing ${lead}. Could you tell me the topics and start times of both presentations?`,
        `${lead} will open the program with a talk on ${items[0]} at ${times[0]}. The second presentation by the same speaker is about ${items[4]}, and it starts at ${times[4]}.`,
      ],
      [
        `Could you list the talks that start before ten fifteen, including the speakers and start times?`,
        `Two talks start before ten fifteen. First, ${lead} will speak about ${items[0]} at ${times[0]}. Then, at ${times[1]}, ${guest} will give a presentation on ${items[1]}.`,
      ],
    ]
    return {
      place: room,
      headers: ['Start', 'Talk', 'Speaker'],
      rows: items.map((subject, i) => [times[i], subject, speakers[i]]),
      note: 'Registration $' + fee + ', including lunch. ' + update,
      ...select(q8, q9, q10, style, session),
    }
  })
}

// Pair each short lookup with a different subset of the table for Question 10.
// Keep changed or canceled entries out of both lookups.
// A sample stays paired with its question. Review fills {date} using the saved event.
function select(q8, q9, q10, style, session) {
  const pair = (session + 2 * style) % 4
  const selected = [q8[pair], q9[style], q10[pair]]
  return {
    questions: selected.map(([question]) => question),
    samples: selected.map(([, sample]) => sample),
  }
}

function excursion(id, title, sites) {
  return group(id, title, sites, ({ items, session, style, district, people }) => {
    const start = 8 * 60 + 15 * (session % 4)
    const afternoon = 13 * 60 + 15 * (session % 3)
    const times = [start, start + 75, start + 150, afternoon, afternoon + 90].map(time)
    const durations = [45, 30, 35, 45, 30]
    const [guide] = people
    const fare = 28 + 4 * session
    const delayed = style % 2 === 1
    const pickup = time(start - 30)
    const revised = time(start + 165)
    const change = delayed
      ? 'New arrival at ' + items[2] + ' is ' + revised + '.'
      : 'No stop at ' + items[2] + ' due to repairs.'
    const q8 = [
      [
        `When do we arrive at ${items[0]}, and how long can we stay?`,
        `We’ll arrive at ${items[0]} at ${times[0]}. You’ll have ${durations[0]} minutes to look around.`,
      ],
      [
        `I’m joining the tour at ${items[1]}. What time will you get there, and who’s our guide?`,
        `We’ll reach ${items[1]} at ${times[1]}, and our guide for the day will be ${guide}.`,
      ],
      [
        `On what date will we visit ${items[4]}, and how long will we spend there?`,
        `We’re visiting ${items[4]} on {date}, and we’ll spend ${durations[4]} minutes there.`,
      ],
      [
        `I have a friend at ${items[3]}. What time should I tell her we’ll be there, and for how long?`,
        `Tell her we’ll arrive at ${times[3]}. We’ll be at ${items[3]} for ${durations[3]} minutes.`,
      ],
    ]
    const q9 = [
      [
        `I was planning to take pictures at ${items[2]}. Are we still going there?`,
        `I’m afraid we won’t be stopping at ${items[2]} because of repairs there.`,
      ],
      [
        `My old itinerary lists ${times[2]} for ${items[2]}. Is that still correct?`,
        `No, the arrival time has changed. We’ll get to ${items[2]} at ${revised}, fifteen minutes later than planned.`,
      ],
      [
        `I heard the trip costs $${(fare - 5)} per person. Is that right?`,
        `Actually, the tour costs $${fare} per person. That’s five dollars more than you heard.`,
      ],
      [
        `Will ${guide} be our guide, as I was told?`,
        `Yes, that’s right. ${guide} is listed as the guide for this tour.`,
      ],
      [
        `A friend said the tour no longer stops at ${items[2]}. Is that true?`,
        `Yes, that’s correct. We’ll be skipping ${items[2]} because of repairs.`,
      ],
      [
        `I thought the bus left at ${times[0]}. Can I arrive at the meeting point then?`,
        `No, that would be too late. The bus leaves ${district} Visitor Center at ${pickup}. ${times[0]} is our arrival time at the first stop.`,
      ],
      [
        `I’ve got $${fare} for one ticket. Is that exactly what I need?`,
        `Yes, that’s exactly right. A ticket for one person costs $${fare}.`,
      ],
      [
        `I heard we’d be meeting at the train station. Is that where I should go?`,
        `No, please come to ${district} Visitor Center. The bus leaves from there at ${pickup}.`,
      ],
    ]
    const q10 = [
      [
        session >= 4
          ? `I only have time for the shorter stops. Which visits last thirty minutes, and what are the arrival times?`
          : `Which two places will we have half an hour to explore, and when do we get to each one?`,
        `There are two thirty-minute stops. Our first one is at ${items[1]}, where we’ll arrive at ${times[1]}. You’ll also have half an hour to explore ${items[4]} when we get there at ${times[4]}.`,
      ],
      [
        `I can only join the afternoon part of the tour. Which stops will we make, when will we arrive, and how long can we stay?`,
        `We’ll make two stops in the afternoon. We’ll arrive at ${items[3]} at ${times[3]} and stay for ${durations[3]} minutes. Our final stop is ${items[4]}. We’ll get there at ${times[4]} and spend ${durations[4]} minutes there.`,
      ],
      [
        `I’d like to know about the two longest visits. Which places will we see, when will we arrive, and how long will we spend there?`,
        `The two longest visits last ${durations[0]} minutes each. We’ll start the day at ${items[0]}, arriving at ${times[0]}. Our other long visit is in the afternoon, when we reach ${items[3]} at ${times[3]}.`,
      ],
      [
        `I need to plan the morning. Could you give me the names, arrival times, and lengths of our first two visits?`,
        `Our first stop is ${items[0]}. We’ll arrive at ${times[0]} and spend ${durations[0]} minutes there. Then we’ll head to ${items[1]}. We’re due there at ${times[1]}, and that visit lasts ${durations[1]} minutes.`,
      ],
    ]
    return {
      place: district + ' Visitor Center',
      headers: ['Arrival', 'Stop', 'Visit'],
      rows: items.map((site, i) => [times[i], site, durations[i] + ' min']),
      note: 'Bus leaves the visitor center at ' + pickup + '. Guide: ' + guide + '. $' + fare + ' per person. ' + change,
      ...select(q8, q9, q10, style, session),
    }
  })
}

function course(id, title, lessons) {
  return group(id, title, lessons, ({ items, session, style, district }) => {
    const times = timetable(session)
    const room = session + 2
    const levels = ['Beginner', 'Advanced', 'Intermediate', 'Advanced', 'Beginner']
    const price = 15 + 3 * session
    const length = 40 + 5 * (session % 4)
    const update = style % 2
      ? 'New room for ' + items[2] + ': Room ' + room + '.'
      : 'Fully booked: ' + items[2] + '.'
    const q8 = [
      [
        `When does the class on ${items[0]} start, and how long does it last?`,
        `The class on ${items[0]} starts at ${times[0]}, and it lasts ${length} minutes.`,
      ],
      [
        `I’m interested in ${items[1]}. Which skill level is it for, and when does it start?`,
        `That’s an advanced class. It’s scheduled to start at ${times[1]}.`,
      ],
      [
        `If I sign up for ${items[3]}, what time should I be there, and what’s the cost?`,
        `The class begins at ${times[3]}. It costs $${price}, including all the supplies you’ll need.`,
      ],
      [
        `Where is the class on ${items[4]} being held, and what time does it begin?`,
        `It’s in Room 1 at ${district} Learning Center. The class begins at ${times[4]}.`,
      ],
    ]
    const q9 = [
      [
        `I’d like to reserve two places in ${items[2]}. Is there any space left?`,
        `I’m sorry, but the class on ${items[2]} is fully booked. There are no seats left.`,
      ],
      [
        `I’m going to Room 1 for ${items[2]}. Do I have the right room?`,
        `Actually, the class on ${items[2]} has moved. Please go to Room ${room} instead.`,
      ],
      [
        `I heard that all of the classes still have seats available. Is that true?`,
        `No, one class is already full. There are no more seats available for ${items[2]}.`,
      ],
      [
        `My confirmation says ${items[2]} will take place in Room ${room}. Is that correct?`,
        `Yes, that’s correct. Room ${room} is the new location for ${items[2]}.`,
      ],
      [
        `A friend told me the class on ${items[2]} is already full. Is that right?`,
        `Yes, your friend is right. The class on ${items[2]} is already fully booked.`,
      ],
      [
        `I believe each class lasts a full hour. Is that true?`,
        `Actually, the classes are a little shorter than that. Each one lasts ${length} minutes.`,
      ],
      [
        `I think I need to pay a separate materials fee for these classes. Is that correct?`,
        `No, you don’t have to pay extra for materials. The $${price} class fee includes supplies.`,
      ],
      [
        `I’m told that I won’t have to buy any supplies for class. Is that right?`,
        `That’s right. All the supplies you need are included in the $${price} fee for each class.`,
      ],
    ]
    const q10 = [
      [
        session >= 4
          ? `I’m interested in classes for advanced students. Could you tell me the subjects, start times and fees?`
          : `I’ve taken lessons for several years. What are the advanced classes, when do they start, and how much is each one?`,
        `You have two advanced classes to choose from. You can take ${items[1]} at ${times[1]} or ${items[3]} at ${times[3]}. They cost $${price} each, including supplies.`,
      ],
      [
        `I’m free after lunch. What classes can I choose from, and what are their times and skill levels?`,
        `There are two afternoon classes. At ${times[3]}, you can take ${items[3]}, which is for advanced students. If you’re a beginner, there’s a class on ${items[4]} at ${times[4]}.`,
      ],
      [
        `I’m a complete beginner. Could you tell me which classes are for beginners, when they start, and how long they last?`,
        `We offer two classes for beginners. In the morning, you can take ${items[0]} at ${times[0]}. In the afternoon, we have ${items[4]} at ${times[4]}. Each class lasts ${length} minutes.`,
      ],
      [
        `I’m deciding between the first two classes. Could you tell me their subjects, levels, and start times?`,
        `The first class is ${items[0]}. It’s for beginners, and it starts at ${times[0]}. Next, we have ${items[1]} at ${times[1]}. That class is designed for advanced students.`,
      ],
    ]
    return {
      place: district + ' Learning Center',
      headers: ['Start', 'Class', 'Level'],
      rows: items.map((lesson, i) => [times[i], lesson, levels[i]]),
      note: 'Room 1. $' + price + ' per class, supplies included. Each class lasts ' + length + ' minutes. ' + update,
      ...select(q8, q9, q10, style, session),
    }
  })
}

function fair(id, title, vendors, categories) {
  return group(id, title, vendors, ({ items, session, style, district }) => {
    const price = 5 + session
    const open = time(9 * 60 + 15 * (session % 4))
    const close = time(17 * 60 + (session % 3) * 30)
    const aisle = 'ABCDEFGH'[session]
    const booths = [1, 2, 3, 4, 5].map(n => aisle + n)
    const newBooth = aisle + '8'
    const [first, second, third] = categories
    const products = [first, second, third, first, second]
    const update = style % 2
      ? items[2] + ' has moved to booth ' + newBooth + '.'
      : items[2] + ' has withdrawn.'
    const q8 = [
      [
        `Which booth belongs to ${items[0]}, and what will they be showing?`,
        `You’ll find ${items[0]} at booth ${booths[0]}. They’ll be displaying ${products[0]}.`,
      ],
      [
        `I’d like to visit ${items[1]}. What’s their booth number, and how early can I get in?`,
        `Their booth number is ${booths[1]}. You can get in as soon as the fair opens at ${open}.`,
      ],
      [
        `I’m looking for ${items[4]}. What do they sell, and where is their booth?`,
        `They sell ${products[4]}. You can find them at booth ${booths[4]} in ${district} Expo Hall.`,
      ],
      [
        `What date is ${items[3]} exhibiting, and when does the fair close?`,
        `They’ll be exhibiting on {date}, and the fair closes at ${close}.`,
      ],
    ]
    const q9 = [
      [
        `I’m counting on meeting the team from ${items[2]}. Are they still coming?`,
        `I’m sorry, but ${items[2]} has withdrawn from the fair. Their team won’t be there.`,
      ],
      [
        `I wrote down booth ${booths[2]} for ${items[2]}. Is that still where I should go?`,
        `No, their location has changed. You’ll find ${items[2]} at booth ${newBooth} instead of booth ${booths[2]}.`,
      ],
      [
        `I heard ${items[2]} has canceled its appearance. Can you confirm that?`,
        `Yes, I can confirm that. ${items[2]} has withdrawn from the fair.`,
      ],
      [
        `I’m bringing my nine-year-old son. Will he need to pay admission too?`,
        `No, he can get in for free. There’s no admission charge for children under twelve.`,
      ],
      [
        `My colleague says the entrance fee is $${(price + 3)} per adult. Is that correct?`,
        `Actually, admission is $${price} per adult. Children under twelve get in free.`,
      ],
      [
        `I was told that ${items[2]} has moved to booth ${newBooth}. Is that right?`,
        `Yes, that’s right. ${items[2]} has moved from booth ${booths[2]} to booth ${newBooth}.`,
      ],
      [
        `I can’t be there until seven in the evening. Will the fair still be open?`,
        `No, I’m afraid the fair will be over by then. It closes at ${close}.`,
      ],
      [
        `I’m buying a ticket for one adult. Is $${price} the correct amount?`,
        `Yes, that’s correct. Admission for one adult is $${price}.`,
      ],
    ]
    const q10 = [
      [
        session >= 4
          ? `My store needs new ${second}. Could you give me the names and booth numbers of both suppliers?`
          : `I’m shopping for ${second}. Which exhibitors should I visit, and what are their booth numbers?`,
        `Two exhibitors will be showing ${second}. You can visit ${items[1]} at booth ${booths[1]}. The other company you’ll want to see is ${items[4]}, and you’ll find them at booth ${booths[4]}.`,
      ],
      [
        `I’ll be covering booths ${booths[3]} and ${booths[4]}. Who will be there, and what will each exhibitor offer?`,
        `At booth ${booths[3]}, you’ll find ${items[3]}. They’ll be showing ${products[3]}. At booth ${booths[4]}, ${items[4]} will have ${products[4]} on display.`,
      ],
      [
        `Can you give me the names and booth locations of both vendors who sell ${first}?`,
        `The first vendor selling ${first} is ${items[0]}. You can visit them at booth ${booths[0]}. The other vendor is ${items[3]}, and their display is at booth ${booths[3]}.`,
      ],
      [
        `Could you tell me which companies are in booths ${booths[0]} and ${booths[1]} and what each one is exhibiting?`,
        `Booth ${booths[0]} belongs to ${items[0]}, and they’ll be showing ${products[0]}. At booth ${booths[1]}, you can meet the team from ${items[1]} and see their selection of ${products[1]}.`,
      ],
    ]
    return {
      place: district + ' Expo Hall',
      headers: ['Booth', 'Exhibitor', 'Product'],
      rows: items.map((vendor, i) => [booths[i], vendor, products[i]]),
      note: open + ' to ' + close + '. Adults $' + price + '. Children under 12 free. ' + update,
      ...select(q8, q9, q10, style, session),
    }
  })
}

function clinic(id, title, services) {
  return group(id, title, services, ({ items, session, style, district }) => {
    const times = timetable(session)
    const fee = 10 + session * 2
    const prices = ['$' + fee, 'Free', '$' + (fee + 5), 'Free', '$' + fee]
    const opens = time(7 * 60 + 15 * (session % 4))
    const changed = time(10 * 60 + 45 + 15 * (session % 4))
    const update = style % 2
      ? 'New start time for ' + items[2] + ': ' + changed + '.'
      : 'Session canceled: ' + items[2] + '.'
    const q8 = [
      [
        `When does the session on ${items[0]} begin, and what’s the fee?`,
        `The session on ${items[0]} starts at ${times[0]}, and the fee is $${fee}.`,
      ],
      [
        `Where can I get help with ${items[1]}, and when does that session start?`,
        `You can get help at ${district} Community Center. That session begins at ${times[1]}.`,
      ],
      [
        `I’d like to try ${items[3]}. Is there a fee, and when does it begin?`,
        `There’s no charge for that session. It starts at ${times[3]}.`,
      ],
      [
        `When is the session on ${items[4]} offered, and how much does it cost?`,
        `The session on ${items[4]} is scheduled for ${times[4]}. It costs $${fee}.`,
      ],
    ]
    const q9 = [
      [
        `I’m planning to come in for ${items[2]}. Is that service still available?`,
        `I’m sorry, but the session on ${items[2]} has been canceled, so that service won’t be available.`,
      ],
      [
        `Is the session on ${items[2]} still at ${times[2]}, or has the time changed?`,
        `The time has changed. The session on ${items[2]} will now begin at ${changed}.`,
      ],
      [
        `Someone told me you only accept cash. Is that the case?`,
        `Actually, we don’t accept cash. If you choose a paid service, you’ll need to pay by card.`,
      ],
      [
        `I heard that the session on ${items[2]} has been delayed until ${changed}. Is that correct?`,
        `Yes, that’s correct. The new start time for ${items[2]} is ${changed}.`,
      ],
      [
        `I was told you’re no longer offering ${items[2]}. Is that right?`,
        `Yes, that’s right. We’ve canceled the session on ${items[2]}.`,
      ],
      [
        `My neighbor said I could register starting at ${opens}. Do I have that right?`,
        `Yes, registration opens at ${opens}. Please come to ${district} Community Center to register in person.`,
      ],
      [
        `I was going to bring cash to pay for a service. Will you accept it?`,
        `No, I’m afraid we only accept card payments. Please bring a card with you.`,
      ],
      [
        `Can I register by phone, as I did last year?`,
        `No, you’ll need to register in person at ${district} Community Center. Registration opens at ${opens}.`,
      ],
    ]
    const q10 = [
      [
        session >= 4
          ? `I’d prefer to attend the free sessions. Could you tell me the topics and start times for both?`
          : `Which services are offered free of charge, and what are their start times?`,
        `You can attend two sessions free of charge. In the morning, we have ${items[1]} at ${times[1]}. If you prefer the afternoon, there’s also a free session on ${items[3]} at ${times[3]}.`,
      ],
      [
        `I won’t be free until noon. Which afternoon sessions can I attend, when do they start, and what are the fees?`,
        `You can attend two sessions after noon. The first is ${items[3]} at ${times[3]}, and that one is free. The second is ${items[4]} at ${times[4]}. There’s a $${fee} charge for that service.`,
      ],
      [
        `I saw two services listed at $${fee} each. Which ones are they, and what time does each one begin?`,
        `There are two sessions that cost $${fee} each. The first one is on ${items[0]} at ${times[0]}. The other one is on ${items[4]} and starts at ${times[4]}.`,
      ],
      [
        `What are the first two sessions of the day, and what are the times and fees for each?`,
        `We start the day with ${items[0]} at ${times[0]}. That service costs $${fee}. Our second session is ${items[1]} at ${times[1]}, and you can attend it free of charge.`,
      ],
    ]
    return {
      place: district + ' Community Center',
      headers: ['Start', 'Service', 'Fee'],
      rows: items.map((service, i) => [times[i], service, prices[i]]),
      note: 'Register in person only from ' + opens + '. Card payments only. ' + update,
      ...select(q8, q9, q10, style, session),
    }
  })
}

function festival(id, title, shows) {
  return group(id, title, shows, ({ items, session, style, district }) => {
    const start = 14 * 60 + 15 * (session % 4)
    const times = [start, start + 65, start + 130, 18 * 60 + 15, 19 * 60 + 30].map(time)
    const [main, small, extra] = session % 2 ? ['Orchard', 'Lake', 'Hill'] : ['North', 'South', 'East']
    const stages = [main, small, extra, small, main]
    const price = 18 + 2 * session
    const length = 35 + 5 * (session % 4)
    const update = style % 2
      ? 'Rain location for ' + items[2] + ': ' + main + ' Stage.'
      : 'Performance canceled: ' + items[2] + '.'
    const q8 = [
      [
        `What’s the start time for ${items[0]}, and which stage should I go to?`,
        `The performance starts at ${times[0]}. Please go to the ${main} Stage.`,
      ],
      [
        `I’m hoping to see ${items[1]}. What time does it begin, and how long is the show?`,
        `That show begins at ${times[1]}, and it runs for ${length} minutes.`,
      ],
      [
        `I’d like to attend ${items[3]}. What is the date, and where is the festival?`,
        `You can see that performance on {date}. The festival takes place at ${district} Park.`,
      ],
      [
        `Which stage will feature ${items[4]}, and when does the performance begin?`,
        `You can see that performance on the ${main} Stage. It starts at ${times[4]}.`,
      ],
    ]
    const q9 = [
      [
        `Is the performance listed for the ${extra} Stage still going ahead as advertised?`,
        `No, I’m afraid the performance on the ${extra} Stage has been canceled.`,
      ],
      [
        `If it rains, should I still go to the ${extra} Stage to see ${items[2]}?`,
        `No, if it rains, you’ll need to go to the ${main} Stage for that performance.`,
      ],
      [
        `Will I really need a separate ticket for every show I see?`,
        `No, you only need one pass. It costs $${price} and covers all the shows.`,
      ],
      [
        `I was told that the day pass is $${price}. Is that right?`,
        `Yes, the day pass costs $${price}, and it gives you access to every show.`,
      ],
      [
        `Someone said that the show on the ${extra} Stage was called off. Is that correct?`,
        `Yes, that’s correct. The performance scheduled for ${times[2]} on the ${extra} Stage has been canceled.`,
      ],
      [
        `I thought the rain location for ${items[2]} was the ${main} Stage. Is that right?`,
        `Yes, that’s right. In case of rain, the performance will move to the ${main} Stage.`,
      ],
      [
        `I’m budgeting $${(price - 4)} for a day pass. Will that cover it?`,
        `I’m afraid that won’t be enough. A day pass costs $${price}, so you’ll need four more dollars.`,
      ],
      [
        `Is it true one pass lets me see all the performances?`,
        `Yes, one pass lets you see every show at the festival. It costs $${price}.`,
      ],
    ]
    const q10 = [
      [
        session >= 4
          ? `I’d like to see both shows on the ${small} Stage. Can you give me their names and start times?`
          : `I’ll be near the ${small} Stage. Which shows are scheduled there, and what are their start times?`,
        `The ${small} Stage has two shows on the program. The first one is ${items[1]}, starting at ${times[1]}. You can come back to the same stage at ${times[3]} to see ${items[3]}.`,
      ],
      [
        `I can’t come until six in the evening. What can I still see, when does each show begin, and on which stage?`,
        `You can still catch two shows. At ${times[3]}, you can see ${items[3]} on the ${small} Stage. Then head over to the ${main} Stage at ${times[4]} to see ${items[4]}.`,
      ],
      [
        `If the weather stays clear, which performances are listed for the ${main} Stage, and when do they start?`,
        `If the weather stays clear, you can see two shows on the ${main} Stage. The first is ${items[0]} at ${times[0]}. In the evening, you can see ${items[4]} at ${times[4]}.`,
      ],
      [
        `Which two performances are scheduled to start before four, and what are their times and locations?`,
        `Two shows begin before four. You can see ${items[0]} on the ${main} Stage at ${times[0]}. The next performance is ${items[1]} on the ${small} Stage, starting at ${times[1]}.`,
      ],
    ]
    return {
      place: district + ' Park',
      headers: ['Start', 'Performance', 'Stage'],
      rows: items.map((show, i) => [times[i], show, stages[i]]),
      note: 'One pass covers all shows for $' + price + '. Shows last ' + length + ' minutes. ' + update,
      ...select(q8, q9, q10, style, session),
    }
  })
}

export const scheduleGroups = [
  seminar('design', 'Accessible Design Summit', [
    'Street Signs', 'Audio Guides', 'Readable Maps', 'Clear Packaging',
    'Better Lighting', 'Wide Entrances', 'Color Contrast', 'Public Seating', 'Voice Controls',
  ]),
  seminar('media', 'Independent Media Forum', [
    'Podcast Editing', 'Live Interviews', 'Reader Surveys', 'Photo Essays', 'Local Reporting',
    'Film Reviews', 'Audio Archives', 'Finding Sponsors', 'Digital Rights',
  ]),
  seminar('wildlife', 'Wildlife Conservation Day', [
    'Marine Habitats', 'Bird Migration', 'City Wildlife', 'Native Bees', 'Wetland Plants',
    'Field Cameras', 'Forest Trails', 'Wildlife Surveys', 'River Restoration',
  ]),
  seminar('hospitality', 'Hotel Management Conference', [
    'Room Service', 'Event Planning', 'Guest Feedback', 'Staff Training', 'Energy Savings',
    'Seasonal Hiring', 'Online Bookings', 'Menu Design', 'Hotel Renovations',
  ]),
  excursion('campus', 'University Discovery Tour', [
    'the East Library', 'the Concert Hall', 'the Science Center', 'the Robotics Lab', 'the Student Union',
    'the Campus Garden', 'the Art Gallery', 'the Radio Studio', 'the Sports Complex',
  ]),
  excursion('craft', 'Artisan Trail by Bus', [
    'Maple Woodshop', 'the Glass Museum', 'Pottery Lane', 'the Weaving Mill', 'the Textile Gallery',
    'the Leather Studio', 'the Paper Museum', 'Printmakers Hall', 'the Jewelry Workshop',
  ]),
  excursion('coast', 'Coastal Heritage Trip', [
    'Anchor Bay', 'Sunset Pier', 'Stone Fort', 'the North Lighthouse', 'the Ocean Museum',
    'the Old Fish Market', 'Dolphin Point', 'the Captain’s House', 'Harbor Bridge',
  ]),
  excursion('farm', 'Countryside Food Tour', [
    'Apple Valley', 'Valley Dairy', 'Berry Hill', 'Honey Grove', 'Meadow Orchard',
    'Oak Farm', 'Garden Vineyard', 'the Cider Mill', 'the Wheat Museum',
  ]),
  course('music', 'Acoustic Guitar Workshops', [
    'Fingerpicking', 'Chord Changes', 'Rhythm Patterns', 'Reading Music', 'Songwriting',
    'Guitar Duets', 'Playing Blues', 'Folk Melodies', 'Playing by Ear',
  ]),
  course('language', 'Business English Day', [
    'Small Talk', 'Sales Calls', 'Giving Feedback', 'Team Meetings', 'Writing Reports',
    'Job Interviews', 'Video Meetings', 'Presentations', 'Customer Emails',
  ]),
  course('textile', 'Textile Arts School', [
    'Fabric Dyeing', 'Embroidery', 'Silk Painting', 'Hand Sewing', 'Quilting',
    'Knitting', 'Crochet', 'Fabric Printing', 'Weaving',
  ]),
  course('computer', 'Spreadsheet Skills Lab', [
    'Formulas', 'Line Charts', 'Budget Planning', 'Sales Analysis', 'Sorting Data',
    'Table Design', 'Data Cleanup', 'Financial Reports', 'Bar Charts',
  ]),
  fair('office', 'Office Furniture Expo', [
    'Maple Works', 'Studio Reed', 'Form Plus', 'Metro Office', 'Design Craft',
    'North Star', 'Room Works', 'Oak House', 'Pine Design',
  ], ['office chairs', 'desks', 'bookcases']),
  fair('camping', 'Outdoor Gear Fair', [
    'Summit Gear', 'Peak Supply', 'Rock Trail', 'Pine Ridge', 'Wilderness Outfitters',
    'Trek West', 'Forest Line', 'Canyon Gear', 'Alpine Life',
  ], ['tents', 'backpacks', 'sleeping bags']),
  fair('cooks', 'Kitchen Equipment Show', [
    'Chef’s Corner', 'Table Arts', 'Cook House', 'Modern Kitchen', 'Market Lane',
    'Culinary Loft', 'Dinner Bell', 'Spring Home', 'Daily Chef',
  ], ['cookware', 'baking supplies', 'mixers']),
  fair('music-store', 'Music Equipment Fair', [
    'Sound City', 'Rhythm Shop', 'Blue Note', 'Studio East', 'Melody House',
    'Pitch Perfect', 'Bright Sound', 'Songbird', 'Harmony Supply',
  ], ['keyboards', 'microphones', 'speakers']),
  clinic('careers', 'Job Search Advice Desk', [
    'Resume Editing', 'Interview Practice', 'Job Searches', 'Cover Letters', 'Career Planning',
    'Salary Research', 'Portfolio Reviews', 'Networking', 'Online Profiles',
  ]),
  clinic('gardens', 'Gardening Help Day', [
    'Soil Testing', 'Plant Care', 'Pruning', 'Pest Control', 'Composting',
    'Lawn Care', 'Garden Design', 'Plant Selection', 'Watering Systems',
  ]),
  clinic('pets', 'Pet Care Clinic', [
    'Nail Trimming', 'Grooming', 'Puppy Training', 'Dental Care', 'Coat Care',
    'Pet Nutrition', 'Ear Cleaning', 'Leash Training', 'Travel Advice',
  ]),
  clinic('tech', 'Personal Technology Clinic', [
    'Phone Setup', 'File Transfers', 'Photo Storage', 'Printer Setup', 'Video Calls',
    'Email Filters', 'Cloud Backups', 'Screen Settings', 'Calendar Setup',
  ]),
  festival('theater', 'Open Air Theater Day', [
    'A Letter Home', 'Two Travelers', 'The Lost Ring', 'New Neighbors', 'A Lucky Day',
    'The Visitor', 'Midnight Train', 'Red Umbrella', 'Last Bus',
  ]),
  festival('jazz', 'Jazz in the Park', [
    'the Echo Quartet', 'the Night Owls', 'the Marcus Lee Trio', 'Jazz Junction', 'the Downtown Duo',
    'Brass Society', 'Coast Ensemble', 'the City Lights Band', 'the April Hill Trio',
  ]),
  festival('dance', 'World Dance Showcase', [
    'River Steps', 'Morning Ballet', 'Island Rhythm', 'City Tango', 'Street Beats',
    'Mountain Dance', 'Summer Waltz', 'Swing Time', 'Tap Parade',
  ]),
  festival('family', 'Family Arts Festival', [
    'The Magic Hat', 'Robot Parade', 'Puppet Picnic', 'Animal Songs', 'Bubble Show',
    'Story Hour', 'Acrobat Trio', 'The Paper Boat', 'Family Circus',
  ]),
]
