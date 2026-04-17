class StaffModel {
  final String id;
  final String email;
  final String? phone;
  final String firstName;
  final String lastName;
  final String? profilePhotoUrl;
  final String tenantId;
  final String? locationId;
  final String? locationName;
  final String role;
  final bool isActive;
  final DateTime createdAt;

  StaffModel({
    required this.id,
    required this.email,
    this.phone,
    required this.firstName,
    required this.lastName,
    this.profilePhotoUrl,
    required this.tenantId,
    this.locationId,
    this.locationName,
    required this.role,
    this.isActive = true,
    required this.createdAt,
  });

  String get fullName => '$firstName $lastName';

  factory StaffModel.fromJson(Map<String, dynamic> json) {
    return StaffModel(
      id: json['id'] as String,
      email: json['email'] as String,
      phone: json['phone'] as String?,
      firstName: json['firstName'] as String,
      lastName: json['lastName'] as String,
      profilePhotoUrl: json['profilePhotoUrl'] as String?,
      tenantId: json['tenantId'] as String,
      locationId: json['locationId'] as String?,
      locationName: json['locationName'] as String?,
      role: json['role'] as String? ?? 'washer',
      isActive: json['isActive'] as bool? ?? true,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'phone': phone,
      'firstName': firstName,
      'lastName': lastName,
      'profilePhotoUrl': profilePhotoUrl,
      'tenantId': tenantId,
      'locationId': locationId,
      'locationName': locationName,
      'role': role,
      'isActive': isActive,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}
