// HoopKing Basketball Legends Integration System
// Comprehensive NBA legend data with training philosophies and inspiration

export interface BasketballLegend {
  id: string
  name: string
  nickname: string
  era: string
  position: string[]
  rating: number
  championships: number

  // Physical & Athletic Profile
  profile: {
    height: string
    weight: string
    wingspan?: string
    verticalLeap?: string
    handSize?: string
    bodyType: 'Athletic' | 'Strong' | 'Lean' | 'Explosive' | 'Endurance'
  }

  // Core Playing Style
  playingStyle: {
    primary: string
    secondary: string[]
    signature: string[]
    weaknesses?: string[]
  }

  // Training Philosophy & Mentality
  philosophy: {
    trainingApproach: string
    mentalityKeywords: string[]
    workEthic: string
    motivation: string
    legendary_quotes: string[]
  }

  // Statistical Dominance
  stats: {
    overall: number
    shooting: number
    finishing: number
    playmaking: number
    defense: number
    athleticism: number
    basketballIQ: number
    clutch: number
  }

  // Training Influence
  training: {
    focusAreas: string[]
    drillTypes: string[]
    workoutIntensity: 'High' | 'Moderate' | 'Extreme' | 'Balanced'
    specializations: string[]
  }

  // Character Building Impact
  characterInfluence: {
    archetype: string
    personalityTraits: string[]
    leadership_style?: string
    competitiveness: number // 1-10
    teamwork: number // 1-10
  }

  // Modern Relevance
  modernRelevance: {
    currentComparisons: string[]
    trainingRelevance: string
    styleEvolution: string
  }
}

export const basketballLegends: BasketballLegend[] = [
  // Point Guards
  {
    id: 'magic_johnson',
    name: 'Magic Johnson',
    nickname: 'Magic',
    era: '1980s-1990s',
    position: ['Point Guard'],
    rating: 97,
    championships: 5,
    profile: {
      height: '6\'9"',
      weight: '220 lbs',
      wingspan: '7\'3"',
      bodyType: 'Athletic'
    },
    playingStyle: {
      primary: 'Floor General',
      secondary: ['Showtime Creator', 'Clutch Performer'],
      signature: ['No-Look Passes', 'Fast Break Leadership', 'Versatile Positioning'],
      weaknesses: ['Three-Point Shooting', 'Perimeter Defense']
    },
    philosophy: {
      trainingApproach: 'Team-First Mentality with Individual Excellence',
      mentalityKeywords: ['Leadership', 'Showtime', 'Team Chemistry', 'Winning'],
      workEthic: 'Relentless team practice and individual skill refinement',
      motivation: 'Making teammates better while achieving greatness',
      legendary_quotes: [
        'Ask not what your teammates can do for you. Ask what you can do for your teammates.',
        'Excellence is a habit. You are what you repeatedly do.'
      ]
    },
    stats: {
      overall: 97,
      shooting: 78,
      finishing: 85,
      playmaking: 99,
      defense: 82,
      athleticism: 88,
      basketballIQ: 99,
      clutch: 95
    },
    training: {
      focusAreas: ['Court Vision', 'Leadership Skills', 'Fast Break Execution', 'Post Moves'],
      drillTypes: ['Passing Accuracy', 'Fast Break Decision Making', 'Team Chemistry'],
      workoutIntensity: 'High',
      specializations: ['Point Guard Skills', 'Leadership Development', 'Clutch Performance']
    },
    characterInfluence: {
      archetype: 'Legendary Floor General',
      personalityTraits: ['Charismatic', 'Team-First', 'Competitive', 'Positive'],
      leadership_style: 'Inspirational and Inclusive',
      competitiveness: 9,
      teamwork: 10
    },
    modernRelevance: {
      currentComparisons: ['LeBron James', 'Luka Dončić', 'Ben Simmons'],
      trainingRelevance: 'Leadership and playmaking fundamentals remain timeless',
      styleEvolution: 'Modern positionless basketball validates Magic\'s versatile approach'
    }
  },

  {
    id: 'stephen_curry',
    name: 'Stephen Curry',
    nickname: 'Chef Curry',
    era: '2010s-Present',
    position: ['Point Guard'],
    rating: 96,
    championships: 4,
    profile: {
      height: '6\'2"',
      weight: '185 lbs',
      wingspan: '6\'3"',
      bodyType: 'Lean'
    },
    playingStyle: {
      primary: 'Revolutionary Shooter',
      secondary: ['Off-Ball Movement', 'Gravity Creator'],
      signature: ['Deep Three-Pointers', 'Quick Release', 'Handle & Shoot'],
      weaknesses: ['Physical Defense', 'Size in Paint']
    },
    philosophy: {
      trainingApproach: 'Obsessive Shooting Practice with Athletic Conditioning',
      mentalityKeywords: ['Innovation', 'Confidence', 'Work Ethic', 'Joy'],
      workEthic: 'Unprecedented shooting volume and precision training',
      motivation: 'Redefining what\'s possible in basketball',
      legendary_quotes: [
        'I can do all things through Christ who strengthens me.',
        'Success is not an accident. Success is actually a choice.'
      ]
    },
    stats: {
      overall: 96,
      shooting: 99,
      finishing: 88,
      playmaking: 93,
      defense: 78,
      athleticism: 86,
      basketballIQ: 95,
      clutch: 96
    },
    training: {
      focusAreas: ['Shooting Range', 'Quick Release', 'Ball Handling', 'Conditioning'],
      drillTypes: ['Deep Range Shooting', 'Off-Dribble Shots', 'Movement Shooting'],
      workoutIntensity: 'Extreme',
      specializations: ['Three-Point Shooting', 'Ball Handling', 'Off-Ball Movement']
    },
    characterInfluence: {
      archetype: 'Game-Changing Shooter',
      personalityTraits: ['Humble', 'Innovative', 'Family-Oriented', 'Joyful'],
      leadership_style: 'Lead by Example',
      competitiveness: 9,
      teamwork: 9
    },
    modernRelevance: {
      currentComparisons: ['Dame Lillard', 'Trae Young', 'Kyrie Irving'],
      trainingRelevance: 'Changed how players approach shooting range and volume',
      styleEvolution: 'Pioneered the modern three-point revolution'
    }
  },

  // Shooting Guards
  {
    id: 'michael_jordan',
    name: 'Michael Jordan',
    nickname: 'His Airness',
    era: '1980s-1990s',
    position: ['Shooting Guard'],
    rating: 99,
    championships: 6,
    profile: {
      height: '6\'6"',
      weight: '218 lbs',
      wingspan: '6\'11"',
      verticalLeap: '46 inches',
      handSize: '9.75 inches',
      bodyType: 'Explosive'
    },
    playingStyle: {
      primary: 'Unstoppable Scorer',
      secondary: ['Elite Defender', 'Clutch Assassin'],
      signature: ['Fadeaway Jumper', 'Tongue Out Dunks', 'Clutch Shots'],
      weaknesses: ['Three-Point Range (Early Career)', 'Team Chemistry (Early)']
    },
    philosophy: {
      trainingApproach: 'Obsessive Perfectionism with Relentless Competition',
      mentalityKeywords: ['Killer Instinct', 'Perfection', 'Winning', 'Intimidation'],
      workEthic: 'Outwork everyone, accept nothing but excellence',
      motivation: 'Being the greatest and proving doubters wrong',
      legendary_quotes: [
        'I took it personal.',
        'I can accept failure, everyone fails at something. But I can\'t accept not trying.'
      ]
    },
    stats: {
      overall: 99,
      shooting: 95,
      finishing: 98,
      playmaking: 88,
      defense: 96,
      athleticism: 98,
      basketballIQ: 96,
      clutch: 99
    },
    training: {
      focusAreas: ['Mid-Range Mastery', 'Defensive Intensity', 'Physical Conditioning', 'Mental Toughness'],
      drillTypes: ['Fadeaway Shots', 'Defensive Slides', 'Competitive Scrimmages'],
      workoutIntensity: 'Extreme',
      specializations: ['Mid-Range Shooting', 'Perimeter Defense', 'Clutch Performance']
    },
    characterInfluence: {
      archetype: 'The GOAT Competitor',
      personalityTraits: ['Ruthless', 'Perfectionist', 'Leader', 'Intimidating'],
      leadership_style: 'Demanding Excellence',
      competitiveness: 10,
      teamwork: 7
    },
    modernRelevance: {
      currentComparisons: ['Kobe Bryant', 'Kawhi Leonard', 'Devin Booker'],
      trainingRelevance: 'Standard for work ethic and competitive mentality',
      styleEvolution: 'Mid-range mastery still relevant in modern game'
    }
  },

  {
    id: 'kobe_bryant',
    name: 'Kobe Bryant',
    nickname: 'Black Mamba',
    era: '1990s-2010s',
    position: ['Shooting Guard'],
    rating: 96,
    championships: 5,
    profile: {
      height: '6\'6"',
      weight: '212 lbs',
      wingspan: '6\'11"',
      bodyType: 'Athletic'
    },
    playingStyle: {
      primary: 'Methodical Assassin',
      secondary: ['Footwork Master', 'Clutch Killer'],
      signature: ['Turnaround Jumper', 'Step-Back', 'Mamba Mentality'],
      weaknesses: ['Shot Selection', 'Ball Movement (Early Career)']
    },
    philosophy: {
      trainingApproach: 'Mamba Mentality - Obsessive Skill Development',
      mentalityKeywords: ['Mamba Mentality', 'Obsession', 'Detail', 'Excellence'],
      workEthic: '4 AM workouts, studying film, perfecting every detail',
      motivation: 'Becoming the best version of yourself',
      legendary_quotes: [
        'The most important thing is to try and inspire people so they can be great at whatever they want to do.',
        'I focus on one thing and one thing only - that\'s trying to win as many championships as I can.'
      ]
    },
    stats: {
      overall: 96,
      shooting: 94,
      finishing: 94,
      playmaking: 86,
      defense: 90,
      athleticism: 92,
      basketballIQ: 96,
      clutch: 98
    },
    training: {
      focusAreas: ['Footwork', 'Shot Creation', 'Mental Preparation', 'Skill Refinement'],
      drillTypes: ['Jab-Step Series', 'Triple Threat', 'Film Study', 'Isolation Moves'],
      workoutIntensity: 'Extreme',
      specializations: ['Shot Creation', 'Footwork', 'Mental Training']
    },
    characterInfluence: {
      archetype: 'The Methodical Assassin',
      personalityTraits: ['Obsessive', 'Detailed', 'Inspirational', 'Driven'],
      leadership_style: 'Lead by Extreme Example',
      competitiveness: 10,
      teamwork: 8
    },
    modernRelevance: {
      currentComparisons: ['Devin Booker', 'Jayson Tatum', 'DeMar DeRozan'],
      trainingRelevance: 'Mamba Mentality approach adopted by elite athletes globally',
      styleEvolution: 'Footwork and mid-range skills remain timeless'
    }
  },

  // Small Forwards
  {
    id: 'lebron_james',
    name: 'LeBron James',
    nickname: 'The King',
    era: '2000s-Present',
    position: ['Small Forward', 'Point Forward'],
    rating: 97,
    championships: 4,
    profile: {
      height: '6\'9"',
      weight: '250 lbs',
      wingspan: '7\'0"',
      bodyType: 'Explosive'
    },
    playingStyle: {
      primary: 'Positionless Dominator',
      secondary: ['Court General', 'Athletic Finisher'],
      signature: ['Chase-Down Blocks', 'No-Look Passes', 'Power Drives'],
      weaknesses: ['Free Throw Shooting (Inconsistent)', 'Three-Point Consistency']
    },
    philosophy: {
      trainingApproach: 'Longevity-Focused with Comprehensive Development',
      mentalityKeywords: ['Longevity', 'Versatility', 'Leadership', 'Evolution'],
      workEthic: 'Scientific approach to training and recovery',
      motivation: 'Breaking barriers and inspiring the next generation',
      legendary_quotes: [
        'I like criticism. It makes you strong.',
        'You have to be able to accept failure to get better.'
      ]
    },
    stats: {
      overall: 97,
      shooting: 86,
      finishing: 96,
      playmaking: 96,
      defense: 89,
      athleticism: 96,
      basketballIQ: 98,
      clutch: 92
    },
    training: {
      focusAreas: ['Versatility', 'Basketball IQ', 'Physical Longevity', 'Leadership'],
      drillTypes: ['Position Flexibility', 'Court Vision', 'Recovery Methods'],
      workoutIntensity: 'High',
      specializations: ['Versatile Skills', 'Athletic Maintenance', 'Leadership Development']
    },
    characterInfluence: {
      archetype: 'The Versatile King',
      personalityTraits: ['Versatile', 'Intelligent', 'Community-Focused', 'Adaptive'],
      leadership_style: 'Empowering and Inclusive',
      competitiveness: 9,
      teamwork: 10
    },
    modernRelevance: {
      currentComparisons: ['Giannis Antetokounmpo', 'Luka Dončić', 'Jayson Tatum'],
      trainingRelevance: 'Model for career longevity and comprehensive skill development',
      styleEvolution: 'Defined the modern positionless basketball era'
    }
  },

  // Power Forwards
  {
    id: 'tim_duncan',
    name: 'Tim Duncan',
    nickname: 'The Big Fundamental',
    era: '1990s-2010s',
    position: ['Power Forward', 'Center'],
    rating: 95,
    championships: 5,
    profile: {
      height: '6\'11"',
      weight: '250 lbs',
      wingspan: '7\'3"',
      bodyType: 'Strong'
    },
    playingStyle: {
      primary: 'Fundamental Excellence',
      secondary: ['Two-Way Anchor', 'Team-First Leader'],
      signature: ['Bank Shot', 'Post Defense', 'Consistency'],
      weaknesses: ['Three-Point Range', 'Flashy Plays']
    },
    philosophy: {
      trainingApproach: 'Fundamentals-Based with Team-First Mentality',
      mentalityKeywords: ['Fundamentals', 'Consistency', 'Team', 'Humility'],
      workEthic: 'Consistent excellence through proven methods',
      motivation: 'Team success through individual reliability',
      legendary_quotes: [
        'Good, better, best. Never let it rest. Until your good is better and your better is best.',
        'I\'m not really worried about what people think about me. I just try to go out and play.'
      ]
    },
    stats: {
      overall: 95,
      shooting: 88,
      finishing: 92,
      playmaking: 85,
      defense: 96,
      athleticism: 82,
      basketballIQ: 98,
      clutch: 94
    },
    training: {
      focusAreas: ['Post Moves', 'Defense', 'Fundamentals', 'Mental Game'],
      drillTypes: ['Post Positioning', 'Defensive Rotations', 'Basic Skills'],
      workoutIntensity: 'Moderate',
      specializations: ['Post Play', 'Interior Defense', 'Leadership']
    },
    characterInfluence: {
      archetype: 'The Reliable Foundation',
      personalityTraits: ['Humble', 'Consistent', 'Team-First', 'Fundamental'],
      leadership_style: 'Quiet Leadership by Example',
      competitiveness: 8,
      teamwork: 10
    },
    modernRelevance: {
      currentComparisons: ['Kawhi Leonard', 'Al Horford', 'Draymond Green'],
      trainingRelevance: 'Fundamentals never go out of style',
      styleEvolution: 'Two-way excellence remains valuable in any era'
    }
  },

  // Centers
  {
    id: 'shaquille_oneal',
    name: 'Shaquille O\'Neal',
    nickname: 'Shaq',
    era: '1990s-2000s',
    position: ['Center'],
    rating: 96,
    championships: 4,
    profile: {
      height: '7\'1"',
      weight: '325 lbs',
      wingspan: '7\'7"',
      bodyType: 'Strong'
    },
    playingStyle: {
      primary: 'Dominant Force',
      secondary: ['Paint Protector', 'Unstoppable Finisher'],
      signature: ['Backboard-Breaking Dunks', 'Shaq Attack', 'Paint Dominance'],
      weaknesses: ['Free Throw Shooting', 'Perimeter Defense', 'Conditioning']
    },
    philosophy: {
      trainingApproach: 'Physical Dominance with Charismatic Leadership',
      mentalityKeywords: ['Dominance', 'Fun', 'Intimidation', 'Confidence'],
      workEthic: 'Natural ability enhanced by competitive drive',
      motivation: 'Being the most dominant player ever',
      legendary_quotes: [
        'I\'m tired of hearing about money, money, money, money, money. I just want to play the game.',
        'Excellence is not a skill. It\'s an attitude.'
      ]
    },
    stats: {
      overall: 96,
      shooting: 72,
      finishing: 99,
      playmaking: 78,
      defense: 88,
      athleticism: 94,
      basketballIQ: 86,
      clutch: 90
    },
    training: {
      focusAreas: ['Post Dominance', 'Physical Strength', 'Intimidation', 'Leadership'],
      drillTypes: ['Power Moves', 'Strength Training', 'Defensive Positioning'],
      workoutIntensity: 'High',
      specializations: ['Post Moves', 'Physical Conditioning', 'Mental Toughness']
    },
    characterInfluence: {
      archetype: 'The Physical Dominator',
      personalityTraits: ['Charismatic', 'Dominant', 'Fun-Loving', 'Confident'],
      leadership_style: 'Charismatic Alpha',
      competitiveness: 9,
      teamwork: 8
    },
    modernRelevance: {
      currentComparisons: ['Joel Embiid', 'Giannis Antetokounmpo', 'Zion Williamson'],
      trainingRelevance: 'Physical dominance and presence still valuable',
      styleEvolution: 'Pure post play less common but still effective when executed'
    }
  }
]

// Helper functions for legend integration
export const getLegendsByPosition = (position: string): BasketballLegend[] => {
  return basketballLegends.filter(legend =>
    legend.position.some(pos => pos.toLowerCase().includes(position.toLowerCase()))
  )
}

export const getLegendByPlayingStyle = (style: string): BasketballLegend[] => {
  return basketballLegends.filter(legend =>
    legend.playingStyle.primary.toLowerCase().includes(style.toLowerCase()) ||
    legend.playingStyle.secondary.some(sec => sec.toLowerCase().includes(style.toLowerCase()))
  )
}

export const getTrainingInfluenceFromLegend = (legendId: string): string[] => {
  const legend = basketballLegends.find(l => l.id === legendId)
  return legend ? legend.training.focusAreas : []
}

export const getPhilosophyFromLegend = (legendId: string): string => {
  const legend = basketballLegends.find(l => l.id === legendId)
  return legend ? legend.philosophy.trainingApproach : ''
}

export const generateArchetypeFromLegend = (legendId: string): string => {
  const legend = basketballLegends.find(l => l.id === legendId)
  return legend ? legend.characterInfluence.archetype : 'Developing Player'
}