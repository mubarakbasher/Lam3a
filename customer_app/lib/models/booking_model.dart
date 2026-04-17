enum BookingStatus {
  pending,
  confirmed,
  inProgress,
  completed,
  cancelled;

  String get displayName {
    switch (this) {
      case BookingStatus.pending:
        return 'Pending';
      case BookingStatus.confirmed:
        return 'Confirmed';
      case BookingStatus.inProgress:
        return 'In Progress';
      case BookingStatus.completed:
        return 'Completed';
      case BookingStatus.cancelled:
        return 'Cancelled';
    }
  }

  static BookingStatus fromString(String value) {
    switch (value.toLowerCase()) {
      case 'pending':
        return BookingStatus.pending;
      case 'confirmed':
        return BookingStatus.confirmed;
      case 'in_progress':
      case 'inprogress':
        return BookingStatus.inProgress;
      case 'completed':
        return BookingStatus.completed;
      case 'cancelled':
        return BookingStatus.cancelled;
      default:
        return BookingStatus.pending;
    }
  }
}

class BookingModel {
  final String id;
  final String serviceId;
  final String? serviceName;
  final String locationId;
  final String? locationName;
  final String vehicleId;
  final String? vehicleName;
  final DateTime date;
  final String timeSlot;
  final BookingStatus status;
  final double totalPrice;
  final List<String> addOnIds;
  final String? notes;
  final int loyaltyPointsToRedeem;
  final DateTime createdAt;

  BookingModel({
    required this.id,
    required this.serviceId,
    this.serviceName,
    required this.locationId,
    this.locationName,
    required this.vehicleId,
    this.vehicleName,
    required this.date,
    required this.timeSlot,
    required this.status,
    required this.totalPrice,
    this.addOnIds = const [],
    this.notes,
    this.loyaltyPointsToRedeem = 0,
    required this.createdAt,
  });

  bool get isUpcoming =>
      status == BookingStatus.pending || status == BookingStatus.confirmed;

  bool get canCancel =>
      status == BookingStatus.pending || status == BookingStatus.confirmed;

  bool get canReschedule =>
      status == BookingStatus.pending || status == BookingStatus.confirmed;

  factory BookingModel.fromJson(Map<String, dynamic> json) {
    return BookingModel(
      id: json['id'] as String,
      serviceId: json['serviceId'] as String,
      serviceName: json['serviceName'] as String?,
      locationId: json['locationId'] as String,
      locationName: json['locationName'] as String?,
      vehicleId: json['vehicleId'] as String,
      vehicleName: json['vehicleName'] as String?,
      date: DateTime.parse(json['date'] as String),
      timeSlot: json['timeSlot'] as String,
      status: BookingStatus.fromString(json['status'] as String),
      totalPrice: (json['totalPrice'] as num).toDouble(),
      addOnIds: (json['addOnIds'] as List<dynamic>?)
              ?.map((e) => e as String)
              .toList() ??
          [],
      notes: json['notes'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }

  Map<String, dynamic> toCreateJson() {
    return {
      'serviceId': serviceId,
      'locationId': locationId,
      'vehicleId': vehicleId,
      'date': date.toIso8601String().split('T')[0],
      'timeSlot': timeSlot,
      'addOnIds': addOnIds,
      if (notes != null) 'notes': notes,
      if (loyaltyPointsToRedeem > 0)
        'loyaltyPointsToRedeem': loyaltyPointsToRedeem,
    };
  }
}
