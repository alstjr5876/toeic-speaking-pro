// Use stable keys so reordering prompts preserves their review examples.
export const opinionTextByKey = new Map()

function topic(id, prompts) {
  const items = Object.entries(prompts).map(([key, prompt]) => {
    let body
    if (Array.isArray(prompt)) {
      const [question, ...options] = prompt
      body = question + '\n\n' + options.map((option) => '• ' + option).join('\n')
    } else if (prompt.endsWith('?')) {
      body = prompt
    } else {
      body = 'Do you agree or disagree with the following statement?\n\n' + prompt
    }
    const text = body + '\n\nUse specific reasons and examples to support your opinion.'
    opinionTextByKey.set(key, text)
    return text
  })
  return { id: 'opinion-' + id, items }
}

export const opinionGroups = [
  topic('hiring', {
    salary: 'Companies should include the salary range in every job advertisement.',
    feedback: 'Employers should give every applicant who attends an interview feedback on their performance.',
    receptionist:
      'A hotel needs a receptionist. Should it hire an experienced local guide or a person who speaks several foreign languages?',
    research:
      'What is the best way for a job applicant to find out what it is really like to work for a company?',
    sales: [
      'Which quality would you value most in a new sales assistant?',
      'A good memory',
      'A friendly manner',
      'The ability to stay calm under pressure',
    ],
  }),
  topic('career-paths', {
    abroad: 'Young professionals should spend some time working abroad if they have the opportunity.',
    promotion: 'Becoming a manager is the best way to measure success in a career.',
    specialist:
      'Would you rather become an expert in one area of your profession or learn to perform several different roles?',
    leaving: 'What is one sign that it is time for someone to leave a job?',
    careerAdvice: [
      'Whose advice would you trust most when considering a career change?',
      'A former supervisor',
      'A close friend',
      'Someone working in the new field',
    ],
  }),
  topic('leadership', {
    weakness: 'Managers should be open with their teams about their own professional weaknesses.',
    routine: 'Team leaders should occasionally do the routine tasks they assign to others.',
    deadline:
      'A team misses an important deadline. Should the leader take full responsibility or ask each member to explain what happened?',
    trust: 'What can a new manager do to earn the trust of an experienced team?',
    responsibility: [
      'Which responsibility of a team leader is the most difficult?',
      'Giving honest feedback',
      'Dividing the work fairly',
      'Keeping everyone motivated',
    ],
  }),
  topic('meetings', {
    quietDay: 'Teams should reserve one day each week for work without meetings.',
    lastSpeaker:
      'The person leading a meeting should wait until everyone else has spoken before expressing an opinion.',
    ideas:
      'When a team needs creative ideas, should members prepare suggestions in advance or develop ideas together during the meeting?',
    participation: 'What is the best way to encourage quiet participants to speak up in a meeting?',
    meetingChange: [
      'Which change would make most meetings more useful?',
      'A shorter agenda',
      'Fewer participants',
      'A written list of responsibilities at the end',
    ],
  }),
  topic('employee-benefits', {
    childcare: 'Employers should help pay for child care near the workplace.',
    partTime: 'A company should offer part-time employees the same benefits as full-time employees.',
    lunch: 'Would you prefer a free lunch at work or a monthly allowance for transportation?',
    elderCare: 'How could an employer support workers who need to care for an older family member?',
    workplace: [
      'Which addition to a workplace would benefit employees most?',
      'A quiet rest area',
      'An exercise room',
      'A small health clinic',
    ],
  }),
  topic('job-training', {
    conference:
      'Employees who attend a professional conference should teach their colleagues what they learned.',
    departments:
      'Training programs are more useful when employees from different departments attend together.',
    training:
      'Would you rather learn a new office system by watching a live demonstration or by following written instructions?',
    evaluation: 'How can companies tell whether a training course has improved the way people work?',
    supervision: [
      'Which course should a company offer to people who are about to become supervisors?',
      'Managing a budget',
      'Resolving conflicts',
      'Interviewing job candidates',
    ],
  }),
  topic('small-business', {
    focus: 'A new business should focus on doing one thing well before adding more products or services.',
    sideBusiness: 'It is wise to keep a regular job while starting a business on the side.',
    rent: 'Would you rather open a store in a busy area with high rent or in a quieter area with low rent?',
    bookstore: 'How could a small bookstore compete with large online sellers?',
    professional: [
      'Which task should the owner of a new business get professional help with first?',
      'Keeping financial records',
      'Designing a website',
      'Finding suitable staff',
    ],
  }),
  topic('customer-care', {
    returns: 'Stores should accept returns without a receipt when an item is clearly defective.',
    complaints: 'One employee should handle a customer’s complaint from beginning to end.',
    callbacks:
      'Would you rather wait on the phone for assistance or arrange for a company to call you back later?',
    welcome:
      'How can employees make first-time customers feel welcome without putting pressure on them to buy something?',
    appliance: [
      'Which service would be most useful after buying a large household appliance?',
      'Free installation',
      'A longer warranty',
      'A demonstration at home',
    ],
  }),
  topic('shopping', {
    quality: 'People save money in the long run by buying fewer items of higher quality.',
    online: 'People are more likely to buy things they do not need when shopping online.',
    outfit:
      'Would you rather rent an expensive outfit for a special occasion or buy a less expensive one you could wear again?',
    supermarket:
      'How could a supermarket make the weekly shopping trip easier for people with young children?',
    membership: [
      'Which feature would persuade you to join a store’s membership program?',
      'Lower prices on everyday items',
      'Free home delivery',
      'Early access to new products',
    ],
  }),
  topic('advertising', {
    disclosure: 'Companies should clearly identify every online post they pay a content creator to publish.',
    humor: 'Humor is the most effective way to make an advertisement memorable.',
    phoneAd:
      'A company wants to introduce a new phone. Should its advertisements explain the technical features or show how people use it in daily life?',
    radio: 'What kind of product is especially difficult to advertise effectively on the radio?',
    festival: [
      'Which would be the best place to advertise a neighborhood festival?',
      'Public buses',
      'A local news website',
      'The windows of nearby stores',
    ],
  }),
  topic('personal-finance', {
    savings:
      'People should save a fixed part of every paycheck even when their income changes from month to month.',
    cash: 'People spend more carefully when they use cash for everyday purchases.',
    windfall:
      'If you received an unexpected gift of money, would you use it to pay for a course or put it aside for emergencies?',
    expense: 'What is one expense people can reduce without giving up something they enjoy?',
    spending: [
      'Which tool would best help someone avoid spending too much?',
      'A written shopping list',
      'Instant payment alerts',
      'A weekly cash allowance',
    ],
  }),
  topic('primary-school', {
    play: 'Young children should have more time for outdoor play during the school day.',
    homework: 'Parents should let children finish their homework without checking it before they turn it in.',
    seating:
      'Should children choose their own seats in class or should the teacher decide where everyone sits?',
    firstWeek: 'How can schools make the first week of classes less stressful for young children?',
    trip: [
      'Which school trip would teach young children the most about their community?',
      'A visit to a farm',
      'A tour of the post office',
      'A day at a local history museum',
    ],
  }),
  topic('teenagers', {
    campusStore: 'Every high school should give students a chance to run a small store on campus.',
    uniform: 'Wearing a school uniform makes it easier for teenagers to feel that they belong.',
    careers:
      'Would teenagers learn more about possible careers from visiting a workplace or interviewing professionals at school?',
    independent: 'What is the most useful skill a teenager can develop before living away from home?',
    confidence: [
      'Which experience would help a shy high school student build confidence?',
      'Performing in a play',
      'Helping a younger student',
      'Serving on the student council',
    ],
  }),
  topic('university', {
    campus: 'First-year college students should be required to live on campus.',
    lectures: 'Universities should make their most popular lectures available to the public for free.',
    classSize:
      'Would you prefer a large lecture taught by a well-known professor or a small class taught by a new instructor?',
    graduates: 'What should a college do to help graduates find their first full-time jobs?',
    commuters: [
      'Which campus service is most important for students who live at home?',
      'Late evening transportation',
      'Lockers for personal belongings',
      'Space to rest between classes',
    ],
  }),
  topic('assessments', {
    retakes: 'Students should be allowed to take a test a second time after reviewing their mistakes.',
    ranking: 'Publishing class rankings encourages students to do their best.',
    quizzes: 'Would you prefer several short quizzes throughout a course or one major exam at the end?',
    grading: 'What is the fairest way to grade a project when some group members do more work than others?',
    science: [
      'Which assignment would best show how well someone understands a science topic?',
      'Explaining it to a beginner',
      'Designing an experiment',
      'Writing a research report',
    ],
  }),
  topic('languages', {
    speaking: 'People should start speaking a new language before they learn many grammar rules.',
    accents: 'Understanding different accents is more useful than trying to sound like a native speaker.',
    correction:
      'Should a conversation partner point out errors immediately or wait until the speaker has finished?',
    vocab: 'What is the best way to remember new words well enough to use them in a conversation?',
    motivation: [
      'Which goal would keep you most motivated to study another language?',
      'Making friends in another country',
      'Qualifying for a new job',
      'Enjoying books in their original language',
    ],
  }),
  topic('reading', {
    fiction: 'Reading fiction helps people understand others who have very different lives.',
    audiobooks: 'Listening to an audiobook is just as valuable as reading the printed book.',
    bookClub:
      'Should a book club choose one book for everyone to read or let each member introduce a different book?',
    library: 'How can a library attract adults who have not read a book for pleasure in years?',
    books: [
      'Which part of an unfamiliar book would most influence your decision to read it?',
      'The opening pages',
      'The description on the cover',
      'Information about the author',
    ],
  }),
  topic('classroom-technology', {
    notes: 'Students remember information better when they take notes by hand.',
    accuracy:
      'Teachers should show students how to check the accuracy of answers produced by artificial intelligence.',
    onlineLessons:
      'Would you prefer an online course with live classes at fixed times or one with lessons you can watch whenever you want?',
    involvement: 'What is the best way for a teacher to keep students involved during an online lesson?',
    virtualReality: [
      'Which subject would benefit most from using virtual reality in class?',
      'History',
      'Biology',
      'Architecture',
    ],
  }),
  topic('digital-devices', {
    calendar: 'A household with several people benefits from sharing one calendar on their phones.',
    maps: 'Relying on navigation apps makes it harder for people to learn their way around a city.',
    computer:
      'When buying a computer, would you choose a lighter model for travel or a more powerful one for working at home?',
    app: 'How can an app designer make a new product easier to use for people with little experience with technology?',
    phone: [
      'Which improvement would make the biggest difference to smartphone users?',
      'Longer battery life',
      'Better protection from damage',
      'More storage space',
    ],
  }),
  topic('social-media', {
    permission: 'People should ask permission before posting photographs of friends online.',
    goals: 'Sharing personal goals online helps people follow through on their plans.',
    privacy:
      'Would you prefer to share updates about your life with a small private group or post them where anyone can see them?',
    communities: 'How can people decide which online communities are worth joining?',
    discussion: [
      'Which tool would do the most to improve online discussions?',
      'A delay before comments appear',
      'A way to report rude behavior',
      'A limit on the number of comments per person',
    ],
  }),
  topic('news', {
    paywall: 'Paying for quality news is worth the expense even when many websites offer free articles.',
    corrections: 'News websites should display corrections as prominently as the original stories.',
    news: 'Would you rather receive short updates throughout the day or read one detailed news summary each evening?',
    reliability: 'How can people decide whether a surprising story is reliable before sharing it?',
    cityNews: [
      'Which kind of information should appear first on a city’s news page?',
      'Changes to public services',
      'Upcoming events',
      'Decisions made by local officials',
    ],
  }),
  topic('screen-entertainment', {
    theater:
      'Watching a movie in a theater is still worth the extra cost even with good home entertainment systems.',
    family: 'Families benefit from choosing one television program to watch together regularly.',
    subtitles:
      'When watching a foreign film for entertainment, do you prefer subtitles or voices recorded in your language?',
    rewatch: 'What makes a movie worth seeing a second time?',
    publicTV: [
      'Which type of program would be the best choice for a new public television channel?',
      'Documentaries about nature',
      'Practical home improvement shows',
      'Performances by local artists',
    ],
  }),
]
