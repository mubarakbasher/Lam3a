class ScheduleModel {
  final String id;
  final String staffId;
  final DateTime date;
  final String startTime;
  final String endTime;
  final String? locationName;
  final bool isOff;
  final String? note;

  ScheduleModel({
    required this.id,
    required this.staffId,
    required this.date,
    required this.startTime,
    required this.endTime,
    this.locationName,
    this.isOff = false,
    this.note,
  });

  factory ScheduleModel.fromJson(Map<String, dynamic> json) {
    return ScheduleModel(
      id: json['id'] as String,
      staffId: json['staffId'] as String,
      date: DateTime.parse(json['date'] as String),
      startTime: json['startTime'] as String? ?? '',
      endTime: json['endTime'] as String? ?? '',
      locationName: json['locationName'] as String?,
      isOff: json['isOff'] as bool? ?? false,
      note: json['note'] as String?,
    );
  }
}

class TimeOffRequest {
  final String id;
  final String staffId;
  final DateTime startDate;
  final DateTime endDate;
  final String reason;
  final String status; // pending, approved, rejected

  TimeOffRequest({
    required this.id,
    required this.staffId,
    required this.startDate,
    required this.endDate,
    required this.reason,
    required this.status,
  });

  factory TimeOffRequest.fromJson(Map<String, dynamic> json) {
    return TimeOffRequest(
      id: json['id'] as String,
      staffId: json['staffId'] as String,
      startDate: DateTime.parse(json['startDate'] as String),
      endDate: DateTime.parse(json['endDate'] as String),
      reason: json['reason'] as String? ?? '',
      status: json['status'] as String? ?? 'pending',
    );
  }
}
