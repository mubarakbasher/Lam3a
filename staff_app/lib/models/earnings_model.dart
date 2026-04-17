class EarningsModel {
  final double totalEarnings;
  final double baseSalary;
  final double tips;
  final double bonuses;
  final double deductions;
  final int jobsCompleted;
  final String period;

  EarningsModel({
    required this.totalEarnings,
    required this.baseSalary,
    required this.tips,
    required this.bonuses,
    required this.deductions,
    required this.jobsCompleted,
    required this.period,
  });

  double get netEarnings => baseSalary + tips + bonuses - deductions;

  factory EarningsModel.fromJson(Map<String, dynamic> json) {
    return EarningsModel(
      totalEarnings: (json['totalEarnings'] as num?)?.toDouble() ?? 0,
      baseSalary: (json['baseSalary'] as num?)?.toDouble() ?? 0,
      tips: (json['tips'] as num?)?.toDouble() ?? 0,
      bonuses: (json['bonuses'] as num?)?.toDouble() ?? 0,
      deductions: (json['deductions'] as num?)?.toDouble() ?? 0,
      jobsCompleted: json['jobsCompleted'] as int? ?? 0,
      period: json['period'] as String? ?? 'daily',
    );
  }
}

class TipModel {
  final String id;
  final String jobId;
  final String customerName;
  final double amount;
  final DateTime date;

  TipModel({
    required this.id,
    required this.jobId,
    required this.customerName,
    required this.amount,
    required this.date,
  });

  factory TipModel.fromJson(Map<String, dynamic> json) {
    return TipModel(
      id: json['id'] as String,
      jobId: json['jobId'] as String,
      customerName: json['customerName'] as String? ?? 'Customer',
      amount: (json['amount'] as num).toDouble(),
      date: DateTime.parse(json['date'] as String),
    );
  }
}
