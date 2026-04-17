enum LoyaltyTier {
  bronze,
  silver,
  gold,
  platinum;

  String get displayName {
    switch (this) {
      case LoyaltyTier.bronze:
        return 'Bronze';
      case LoyaltyTier.silver:
        return 'Silver';
      case LoyaltyTier.gold:
        return 'Gold';
      case LoyaltyTier.platinum:
        return 'Platinum';
    }
  }

  static LoyaltyTier fromString(String value) {
    switch (value.toLowerCase()) {
      case 'silver':
        return LoyaltyTier.silver;
      case 'gold':
        return LoyaltyTier.gold;
      case 'platinum':
        return LoyaltyTier.platinum;
      default:
        return LoyaltyTier.bronze;
    }
  }
}

class TierProgress {
  final String currentTier;
  final String? nextTier;
  final int pointsNeeded;
  final int lifetimePoints;
  final int percentage;

  TierProgress({
    required this.currentTier,
    this.nextTier,
    required this.pointsNeeded,
    required this.lifetimePoints,
    required this.percentage,
  });

  factory TierProgress.fromJson(Map<String, dynamic> json) {
    return TierProgress(
      currentTier: json['currentTier'] as String,
      nextTier: json['nextTier'] as String?,
      pointsNeeded: json['pointsNeeded'] as int,
      lifetimePoints: json['lifetimePoints'] as int,
      percentage: json['percentage'] as int,
    );
  }
}

class CustomerLoyalty {
  final int points;
  final LoyaltyTier tier;
  final TierProgress tierProgress;
  final int totalWashes;
  final double totalSpent;
  final bool isEnabled;
  final RedemptionRules redemptionRules;

  CustomerLoyalty({
    required this.points,
    required this.tier,
    required this.tierProgress,
    required this.totalWashes,
    required this.totalSpent,
    required this.isEnabled,
    required this.redemptionRules,
  });

  factory CustomerLoyalty.fromJson(Map<String, dynamic> json) {
    return CustomerLoyalty(
      points: json['points'] as int,
      tier: LoyaltyTier.fromString(json['tier'] as String),
      tierProgress:
          TierProgress.fromJson(json['tierProgress'] as Map<String, dynamic>),
      totalWashes: json['totalWashes'] as int,
      totalSpent: (json['totalSpent'] as num).toDouble(),
      isEnabled: json['isEnabled'] as bool,
      redemptionRules: RedemptionRules.fromJson(
          json['redemptionRules'] as Map<String, dynamic>),
    );
  }
}

class RedemptionRules {
  final int pointsPerCurrencyDiscount;
  final int maxRedemptionPercentage;
  final int minimumPointsToRedeem;

  RedemptionRules({
    required this.pointsPerCurrencyDiscount,
    required this.maxRedemptionPercentage,
    required this.minimumPointsToRedeem,
  });

  factory RedemptionRules.fromJson(Map<String, dynamic> json) {
    return RedemptionRules(
      pointsPerCurrencyDiscount: json['pointsPerCurrencyDiscount'] as int,
      maxRedemptionPercentage: json['maxRedemptionPercentage'] as int,
      minimumPointsToRedeem: json['minimumPointsToRedeem'] as int,
    );
  }
}

class LoyaltyTransaction {
  final String id;
  final String type;
  final int points;
  final int balanceAfter;
  final String? description;
  final String? bookingId;
  final DateTime createdAt;

  LoyaltyTransaction({
    required this.id,
    required this.type,
    required this.points,
    required this.balanceAfter,
    this.description,
    this.bookingId,
    required this.createdAt,
  });

  factory LoyaltyTransaction.fromJson(Map<String, dynamic> json) {
    return LoyaltyTransaction(
      id: json['id'] as String,
      type: json['type'] as String,
      points: json['points'] as int,
      balanceAfter: json['balanceAfter'] as int,
      description: json['description'] as String?,
      bookingId: json['bookingId'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }
}

class AvailableReward {
  final int pointsCost;
  final double discountAmount;
  final String description;

  AvailableReward({
    required this.pointsCost,
    required this.discountAmount,
    required this.description,
  });

  factory AvailableReward.fromJson(Map<String, dynamic> json) {
    return AvailableReward(
      pointsCost: json['pointsCost'] as int,
      discountAmount: (json['discountAmount'] as num).toDouble(),
      description: json['description'] as String,
    );
  }
}
