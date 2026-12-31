/* ---------- everything anybody says out loud. key: [who, words] ---------- */
const LN = {
  /* the beginning */
  i1: ['Wren', 'Mama says it is ten past four. It was ten past four yesterday, too.'],
  i2: ['Mother Meridian', 'There was a smith in Vesper who never asked what a nail was for.'],
  i3: ['Mother Meridian', 'I ordered four. Three to hold the light. One to hold the day.'],
  i4: [
    'Mother Meridian',
    'And when the Smith came weeping, to ask how it might be undone, I was kind. I said to bury them facing up. So as not to miss the view.'
  ],
  i5: ['Wren', 'I waited until everybody was praying. Then I asked somebody to dig you up.'],
  i6: ['Wren', 'I asked everybody, actually. It took a while.'],
  /* the smithy */
  s1: [
    'Mother Meridian',
    'Four nails, Smith. Black iron. Three at fourteen feet. One at two hundred and forty.'
  ],
  s2: ['Mother Meridian', 'What does it hang? A picture I never want to stop looking at.'],
  s3: ['Wren', 'It was good work. It did not even creak.'],
  /* the wire */
  t1: [
    'Ruth Calloway',
    'Vesper to all stations. Stop. Sun has not moved since ten past four Thursday. Stop.'
  ],
  t2: ['Ruth Calloway', 'Pull the three, and the fourth comes loose. Stop. Is anybody there. Stop.'],
  /* the street is clear */
  d1: ['Gus', 'Do not shoot. We are the ones who hide.'],
  d2: [
    'Edda',
    'Eleven days in a cellar with a carpenter. I would like to see the sky, and then I would like it to go away.'
  ],
  d3: ['Wick', 'You could have just said you enjoyed the company.'],
  d4: ['Abel', 'That gauntlet. I know that work. You are the one who made them. The nails.'],
  d5: [
    'Gus',
    'Then you are the one who can pull them. Three keepers, three nails. A lamplighter, a glazier and a deacon. Come to the bar. I will show you where.'
  ],
  /* Gus, over the bar */
  g1: [
    'Gus',
    'West is Sorrow Junction. Brother Tallow keeps the lamps there. Thirty years a lamplighter, and frightened of the dark. Get him away from his oil, or get him right up against it.'
  ],
  g2: [
    'Gus',
    'East is the Glass Orchard. Sister Vitrine. There is a lot of her about. Only one of them casts a shadow.'
  ],
  g3: [
    'Gus',
    'South is the Wash. Deacon Marrow goes down into hot sand like you would go down the stairs. It does not have him in the shade.'
  ],
  g4: [
    'Gus',
    'And while you are out, people here need things. Ask them. There is a board outside, too. The board pays.'
  ],
  /* first night */
  n1: ['Wren', 'Oh. Oh, it moved.'],
  n2: ['Mother Meridian', 'Smith. Put that back.'],
  n3: ['Odile', 'Well, look at that. A customer, and a window with nothing in it but dark.'],
  /* the junction */
  b1: ['Brother Tallow', 'Every lamp. Every hour. Do you know how many matches that is?'],
  b2: ['Brother Tallow', 'I looked into the dark for thirty years, Smith. I am not going to look any more.'],
  b3: ['Brother Tallow', 'Do not put it out. Please. Not that one.'],
  b4: ['Brother Tallow', 'Oh. They are only asleep.'],
  /* the orchard */
  v1: ['Sister Vitrine', 'Hello. Hello. Hello. Do not be alarmed. Most of us are not here.'],
  v2: [
    'Sister Vitrine',
    'I wept for you, once. I kept the apron. I look at it, and she looks at it, and we all agree it was very sad.'
  ],
  v3: ['Sister Vitrine', 'Which of me are you angry with?'],
  v4: ['Sister Vitrine', 'There. Now there is only one. How quiet she is.'],
  /* the wash */
  m1: [
    'Deacon Marrow',
    'It swam here, when this was a sea. It tells me about it. It does not know that it is dead. Nobody has had a night to tell it in.'
  ],
  m2: ['Deacon Marrow', 'Come down, Smith. The sand is warm. The sand keeps everything.'],
  m3: ['Deacon Marrow', 'It is cold! It is cold, let me back in!'],
  m4: ['Deacon Marrow', 'Everything happens at night. Bless you. Bless you. Go on.'],
  /* Mother */
  q1: [
    'Mother Meridian',
    'She breathes in. That is all I bought. She breathes in, and then she breathes in again.'
  ],
  q2: [
    'Mother Meridian',
    'You have no children, Smith. You have a hammer. You would not know which of them you were holding.'
  ],
  q3: ['Mother Meridian', 'Stand in the light. Nothing can hurt us in the light.'],
  q4: ['Mother Meridian', 'I will drive it through the pair of us.'],
  q5: ['Mother Meridian', 'She will be so cold. You do not know how cold she gets.'],
  q6: ['Wren', 'Mama. Mama, it is all right. Let them past.'],
  /* endings */
  e0a: ['Wren', 'Oh. There they are.'],
  e0b: ['Wren', 'One. Two. Three. That one is moving. Does it count if it is moving?'],
  e0c: ['Wren', 'Forty one. I am going to sleep now. Thank you for the nail. And for the other thing.'],
  e1a: ['Wren', 'It is all right. I am not cross.'],
  e1b: ['Wren', 'Mama says it is ten past four.'],
  /* the siege */
  z1: [
    'Gus',
    'Two nails out, and she has noticed. There are torches on the south road. I stopped counting at a number I did not like.'
  ],
  z2: ['Edda', 'They are not coming to be healed.'],
  z3: [
    'Abel',
    'Then we stand here. Everything you put back in this town, it can hit back. Lamps, forge, tower. The more you have built, the better our odds.'
  ],
  z4: ['Gus', 'Tell me when, and I will ring the bell.'],
  z5: [
    'Mother Meridian',
    'Vesper. You have been keeping lamps. You have been sleeping. I can hear you sleeping, all the way up here.'
  ],
  z6: ['Mother Meridian', 'Bring me everyone who has shut their eyes.'],
  z7: ['Wick', 'South end! They are at the south end!'],
  z8: ['Mae', 'North road! There is more of them, and they have brought a big one!'],
  z9: ['Abel', 'They are on the roofs! Get up there with them!'],
  z10: ['Moss', 'They are after the well house! Do not let them light it!'],
  z11: ['Gus', 'That is the last of them. That is the LAST of them! Somebody pour something!'],
  z12: ['June', 'They went straight through my beans. I hit one with a spade. I would like to do it again.'],
  z13: [
    'Edda',
    'Nobody died. I would like that written down. It was night, they could have, and nobody did.'
  ],
  /* the train */
  r1: ['Orrin', 'Three nails out, and the road north is all faces. You will not walk it.'],
  r2: [
    'Wick',
    'You do not have to walk it. There is a locomotive at Sorrow Junction, and I have opinions about boilers.'
  ],
  r3: ['Gus', 'The four ten. It has been arriving for forty years. Go and see if it knows how to leave.'],
  r4: [
    'Wick',
    'I have got pressure! I have got a great deal of pressure! Pull the regulator, and stay off the ground!'
  ],
  r5: ['Wick', 'Riders on the left! Mind the couplings!'],
  r6: ['Wick', 'That is the gorge! Hold on to something that is not me!'],
  r7: ['Wick', 'They are on the roof! All of them are on the roof!'],
  r8: ['Wick', 'I cannot stop it! I never said that I could stop it!'],
  r9: ['Conductor', 'Ten past four. All change, please. All change.'],
  /* Gus: the last barrel */
  ga1: [
    'Gus',
    'There is one barrel left in the county. Forty year old, by which I mean it was four, and then it was Thursday. It is with the last wagons, to the south east.'
  ],
  ga2: [
    'Gus',
    'They will want it back, so do not dawdle. And it leaks if you get shot. So do you, I suppose.'
  ],
  ga3: ['Gus', 'Would you smell that. I am going to charge people a coin just to stand near it.'],
  /* Abel: straight shot */
  ab1: [
    'Abel',
    'I set plates up on the wall behind the livery. Forty five seconds. I want to see if it is the gun that pulls left, or you.'
  ],
  ab2: ['Abel', 'Not bad. I have seen worse from people with both eyes.'],
  ab3: ['Abel', 'Well. It was not the gun, then. Try it again.'],
  ab4: ['Abel', 'That was all of them. I am going to need more plates. Mae is going to need more plates.'],
  /* Edda: quiet work */
  ed1: [
    'Edda',
    'They have three people tied to posts at the Dry Baptistry, to be looked at. If the choir there hears you, they will hurry it along.'
  ],
  ed2: [
    'Edda',
    'So do not be heard. I do not say that because I am a doctor. I say it because I have met you.'
  ],
  ed3: ['Edda', 'Sunburn, thirst, and a great deal of swearing. They will be fine.'],
  edx: ['Captive', 'Quick, quick, this one, the knot is at the back.'],
  edy: ['Captive', 'You are the Smith. You are dead! I am so pleased.'],
  edz: ['Captive', 'I was just starting to agree with them. Get me out of here.'],
  /* Wick: the wire */
  wi1: [
    'Wick',
    "Ruth's wire runs out past the Orchard road. Three poles down. I cut the parts, you do the climbing, nobody falls off anything."
  ],
  wi2: ['Wick', 'It hums when it goes live. They hate the hum. You will have company at every pole.'],
  wi3: ['Wick', 'Listen. Listen! That is somebody else. That is another TOWN.'],
  /* Moss: the quarter mile */
  mo1: [
    'Moss',
    'You ride like you are being chased by it. Out by the east trail I tied red rags to some poles. Go round them. I will count.'
  ],
  mo2: ['Moss', 'That was quick. Do not let it go to your head. It was the horse.'],
  mo3: ['Moss', 'I went and had my lunch. You were still going.'],
  /* Mae: a proper supper */
  ma1: [
    'Mae',
    'I am going to make one proper supper, with courses. I need three good cuts of meat, and a snake. Do not ask me about the snake.'
  ],
  ma2: ['Mae', 'Sit. SIT. Everybody is having seconds, and nobody is having opinions.'],
  /* June: high mail */
  ju1: [
    'June',
    'Beans need bees. There are flowers up on the tops, where the wind leaves them alone. If you scattered seed on all five, there would be bees by, well. By Friday.'
  ],
  ju2: ['June', 'You did all five. On those little ropes. I felt sick the whole time, and I was down here.'],
  /* Tobias: overwatch */
  to1: [
    'Tobias',
    'There is a family walking in across the flat. Four of them, and every robe for a mile. I have a good rock, and bad eyes.'
  ],
  to2: [
    'Tobias',
    'Take the long gun, and lie down. They walk. You shoot what is running at them. That is all there is to it.'
  ],
  to3: ['Tobias', 'All in. Every one of them. I am going to sit down now, and shake a bit. You go on.'],
  to4: ['Tobias', 'We go again. I will not sleep otherwise. Nobody will.'],
  /* Ruth: the courier */
  ru1: [
    'Ruth Calloway',
    'They have a rider. He carries her letters between the nails, and he does not stop, not ever. I ran a wire for six years, and he is the only thing that ever beat me.'
  ],
  ru2: ['Ruth Calloway', 'Get his bag. I do not care what you do with him. Well. I care a little.'],
  ru3: ['Ruth Calloway', 'These are not orders. These are all to Wren. She writes to her, from upstairs.'],
  /* Cobb: faces of gold */
  co1: [
    'Sheriff Cobb',
    'They melt what they take, and cast it into faces. Four big ones, out where the roads cross. I would call that evidence. I would like you to blow it up.'
  ],
  co2: ['Sheriff Cobb', 'I heard all four go. I have not enjoyed anything so much since I was alive.'],
  co3: [
    'Sheriff Cobb',
    'Four names on my warrant sheet besides hers. Strike them off, and there is something in the drawer for you.'
  ],
  /* Odile: closing time */
  od1: [
    'Odile',
    'I have not closed in forty years. I would like to do it properly. Go round and tell them. Last orders. There are five of them still out walking, and they will want to be asked nicely.'
  ],
  od2: ['Odile', 'That is everybody. Lights, love. Get the lights.'],
  odx: ['A regular', 'Is it that time already? I suppose that it must be.'],
  ody: ['A regular', 'I only came in for the one.'],
  odz: ['A regular', 'Good night, then. Fancy that. Good NIGHT.'],
  /* the board, and passing remarks */
  bo1: ['Gus', 'That is one off the board. Drink something before you take another.'],
  bo2: ['Abel', 'You are making the rest of us look idle.'],
  bo3: ['Mae', 'Money for that? I would have done it for nothing, and enjoyed it more.'],
  /* Mother, now and then, on the wind */
  w1: ['Mother Meridian', 'I can feel you walking about, Smith. You always did leave the door open.'],
  w2: ['Mother Meridian', 'It is warm. It is always going to be warm. Why would you take that from people?'],
  w3: ['Mother Meridian', 'I comb her hair. It does not grow. I comb it anyway.'],
  w4: ['Mother Meridian', 'You made four. I only ever asked for four. Whose idea was it, really?'],
  w5: ['Wren', 'The lady with the glass face says that I am sleeping. I am not. I am just being polite.'],
  w6: ['Wren', 'I can see you from here. You look like a crumb. You are going the right way, crumb.'],
  /* robes */
  c1: ['robe', 'There! In the shade!'],
  c2: ['robe', 'Blessed is the noon!'],
  c3: ['robe', 'The Smith is up! The Smith is up!'],
  c4: ['robe', 'Stand in the light, friend!'],
  c5: ['robe', 'Do not let them near the chain!'],
  c6: ['robe', 'I saw a shadow move.'],
  c7: ['robe', 'Give up the dim!'],
  c8: ['robe', 'Ring the bell!'],
  c9: ['robe', 'Nothing can hurt us in the sun.'],
  c10: ['robe', 'Who is there? Come out and be seen.'],
  c11: ['robe', 'Must have been the wind. Blessed be the wind.'],
  c12: ['robe', 'Where did they go?'],
  c13: ['robe', 'The light! Bring back the light!'],
  c14: ['robe', 'It is dark. It is dark, I cannot, it is dark!'],
  c15: ['robe', 'Brother, my hands are cold.'],
  c16: ['robe', 'Is that the time?'],
  f1: ['robe2', 'She sees you!'],
  f2: ['robe2', 'There is no shade for you here!'],
  f3: ['robe2', 'Look up, sister, look up!'],
  f4: ['robe2', 'Over there, by the wall!'],
  f5: ['robe2', 'I heard a footstep. We do not have footsteps.'],
  f6: ['robe2', 'Nobody there. How lovely.'],
  f7: ['robe2', 'Who put the sun out?'],
  f8: ['robe2', 'I was going to be so good.']
};
