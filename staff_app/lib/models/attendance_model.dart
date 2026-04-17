class AttendanceModel {
  final String id;
  final String staffId;
  final DateTime clockIn;
  final DateTime? clockOut;
  final Duration? totalHours;
  final DateTime date;

  AttendanceModel({
    required this.id,
    required this.staffId,
    required this.clockIn,
    this.clockOut,
    this.totalHours,
    required this.date,
  });

  bool get isClockedIn => clockOut == null;

  Duration get workedDuration {
    if (clockOut != null) return clockOut!.difference(clockIn);
    return DateTime.now().difference(clockIn);
  }

  factory AttendanceModel.fromJson(Map<String, dynamic> json) {
    return AttendanceModel(
      id: json['id'] as String,
      staffId: json['staffId'] as String,
      clockIn: DateTime.parse(json['clockIn'] as String),
      clockOut: json['clockOut'] != null
          ? DateTime.parse(json['clockOut'] as String)
          : null,
      totalHours: json['totalHours'] != null
          ? Duration(minutes: (json['totalHours'] as num).toInt())
          : null,
      date: DateTime.parse(
          json['date'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}
