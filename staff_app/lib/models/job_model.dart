enum JobStatus {
  pending,
  inProgress,
  completed,
  cancelled;

  String get displayName {
    switch (this) {
      case JobStatus.pending:
        return 'Pending';
      case JobStatus.inProgress:
        return 'In Progress';
      case JobStatus.completed:
        return 'Completed';
      case JobStatus.cancelled:
        return 'Cancelled';
    }
  }

  static JobStatus fromString(String value) {
    switch (value.toLowerCase()) {
      case 'pending':
        return JobStatus.pending;
      case 'in_progress':
      case 'inprogress':
        return JobStatus.inProgress;
      case 'completed':
        return JobStatus.completed;
      case 'cancelled':
        return JobStatus.cancelled;
      default:
        return JobStatus.pending;
    }
  }

  String toApiString() {
    switch (this) {
      case JobStatus.pending:
        return 'pending';
      case JobStatus.inProgress:
        return 'in_progress';
      case JobStatus.completed:
        return 'completed';
      case JobStatus.cancelled:
        return 'cancelled';
    }
  }
}

class JobModel {
  final String id;
  final String bookingId;
  final String? staffId;
  final String? staffName;
  final String serviceName;
  final String serviceType;
  final String locationName;
  final String customerName;
  final String? customerPhone;
  final String vehicleMake;
  final String vehicleModel;
  final String vehicleColor;
  final String vehiclePlate;
  final DateTime scheduledDate;
  final String timeSlot;
  final JobStatus status;
  final DateTime? startTime;
  final DateTime? endTime;
  final String? notes;
  final List<String> photoUrls;
  final bool isWalkIn;
  final bool hasFlaggedIssue;
  final String? flaggedIssueNote;
  final double? tipAmount;
  final double price;
  final DateTime createdAt;

  JobModel({
    required this.id,
    required this.bookingId,
    this.staffId,
    this.staffName,
    required this.serviceName,
    required this.serviceType,
    required this.locationName,
    required this.customerName,
    this.customerPhone,
    required this.vehicleMake,
    required this.vehicleModel,
    required this.vehicleColor,
    required this.vehiclePlate,
    required this.scheduledDate,
    required this.timeSlot,
    required this.status,
    this.startTime,
    this.endTime,
    this.notes,
    this.photoUrls = const [],
    this.isWalkIn = false,
    this.hasFlaggedIssue = false,
    this.flaggedIssueNote,
    this.tipAmount,
    required this.price,
    required this.createdAt,
  });

  String get vehicleInfo => '$vehicleMake $vehicleModel ($vehicleColor)';
  String get vehiclePlateDisplay => vehiclePlate;

  Duration? get washDuration {
    if (startTime != null && endTime != null) {
      return endTime!.difference(startTime!);
    }
    return null;
  }

  bool get canStart => status == JobStatus.pending;
  bool get canComplete => status == JobStatus.inProgress;

  factory JobModel.fromJson(Map<String, dynamic> json) {
    return JobModel(
      id: json['id'] as String,
      bookingId: json['bookingId'] as String,
      staffId: json['staffId'] as String?,
      staffName: json['staffName'] as String?,
      serviceName: json['serviceName'] as String? ?? 'Car Wash',
      serviceType: json['serviceType'] as String? ?? 'basic',
      locationName: json['locationName'] as String? ?? '',
      customerName: json['customerName'] as String? ?? 'Customer',
      customerPhone: json['customerPhone'] as String?,
      vehicleMake: json['vehicleMake'] as String? ?? '',
      vehicleModel: json['vehicleModel'] as String? ?? '',
      vehicleColor: json['vehicleColor'] as String? ?? '',
      vehiclePlate: json['vehiclePlate'] as String? ?? '',
      scheduledDate: DateTime.parse(json['scheduledDate'] as String? ??
          json['date'] as String? ??
          DateTime.now().toIso8601String()),
      timeSlot: json['timeSlot'] as String? ?? '',
      status: JobStatus.fromString(json['status'] as String? ?? 'pending'),
      startTime: json['startTime'] != null
          ? DateTime.parse(json['startTime'] as String)
          : null,
      endTime: json['endTime'] != null
          ? DateTime.parse(json['endTime'] as String)
          : null,
      notes: json['notes'] as String?,
      photoUrls: (json['photoUrls'] as List<dynamic>?)
              ?.map((e) => e as String)
              .toList() ??
          [],
      isWalkIn: json['isWalkIn'] as bool? ?? false,
      hasFlaggedIssue: json['hasFlaggedIssue'] as bool? ?? false,
      flaggedIssueNote: json['flaggedIssueNote'] as String?,
      tipAmount: (json['tipAmount'] as num?)?.toDouble(),
      price: (json['price'] as num?)?.toDouble() ?? 0,
      createdAt: DateTime.parse(
          json['createdAt'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}
