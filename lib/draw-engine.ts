export interface EligibleUser {
  userId: string;
  scores: number[];
}

export interface DrawResult {
  five_match: { userId: string; matchedNumbers: number[] }[];
  four_match: { userId: string; matchedNumbers: number[] }[];
  three_match: { userId: string; matchedNumbers: number[] }[];
  draw_numbers: number[];
}

export interface PrizeCalculation {
  five_match_pool: number;
  four_match_pool: number;
  three_match_pool: number;
  per_winner: {
    five_match: number;
    four_match: number;
    three_match: number;
  };
}

// Generate 5 unique random numbers between 1-45
export function generateDrawNumbers(): number[] {
  const numbers = new Set<number>();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(numbers);
}

// Match users scores against drawn numbers
export function matchUsers(
  drawnNumbers: number[],
  users: EligibleUser[],
): DrawResult {
  const five_match: DrawResult["five_match"] = [];
  const four_match: DrawResult["four_match"] = [];
  const three_match: DrawResult["three_match"] = [];

  const drawnSet = new Set(drawnNumbers);

  for (const user of users) {
    const matched = user.scores.filter((s) => drawnSet.has(s));
    const matchedNumbers = matched;

    // Only award highest tier per user
    if (matched.length >= 5) {
      five_match.push({ userId: user.userId, matchedNumbers });
    } else if (matched.length >= 4) {
      four_match.push({ userId: user.userId, matchedNumbers });
    } else if (matched.length >= 3) {
      three_match.push({ userId: user.userId, matchedNumbers });
    }
  }

  return {
    five_match,
    four_match,
    three_match,
    draw_numbers: drawnNumbers,
  };
}

// Calculate prize amounts per tier
export function calculatePrizes(
  poolTotal: number,
  jackpotCarriedOver: number,
  result: DrawResult,
): PrizeCalculation {
  const totalPool = poolTotal + jackpotCarriedOver;

  const five_match_pool = totalPool * 0.4;
  const four_match_pool = poolTotal * 0.35;
  const three_match_pool = poolTotal * 0.25;

  const fiveWinners = result.five_match.length;
  const fourWinners = result.four_match.length;
  const threeWinners = result.three_match.length;

  return {
    five_match_pool,
    four_match_pool,
    three_match_pool,
    per_winner: {
      five_match: fiveWinners > 0 ? five_match_pool / fiveWinners : 0,
      four_match: fourWinners > 0 ? four_match_pool / fourWinners : 0,
      three_match: threeWinners > 0 ? three_match_pool / threeWinners : 0,
    },
  };
}

// Calculate pool total from active subscriber count
export function calculatePoolTotal(
  activeSubscriberCount: number,
  monthlyPlanAmount = 999,
  yearlyPlanAmount = 9999,
): number {
  // Simplified — assumes all monthly for now
  // Can be extended to handle mixed plans
  return activeSubscriberCount * monthlyPlanAmount;
}
