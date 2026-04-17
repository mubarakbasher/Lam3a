class OperatingHours {
  final String day;
  final String openTime;
  final String closeTime;
  final bool isClosed;

  OperatingHours({
    required this.day,
    required this.openTime,
    required this.closeTime,
    this.isClosed = false,
  });

  factory OperatingHours.fromJson(Map<String, dynamic> json) {
    return OperatingHours(
      day: json['day'] as String,
      openTime: json['openTime'] as String,
      closeTime: json['closeTime'] as String,
      isClosed: json['isClosed'] as bool? ?? false,
    );
  }
}

class LocationModel {
  final String id;
  final String name;
  final String? nameAr;
  final String address;
  final String? addressAr;
  final double? latitude;
  final double? longitude;
  final double? rating;
  final int? reviewCount;
  final int dailyCapacity;
  final List<OperatingHours> operatingHours;
  final bool isActive;

  LocationModel({
    required this.id,
    required this.name,
    this.nameAr,
    required this.address,
    this.addressAr,
    this.latitude,
    this.longitude,
    this.rating,
    this.reviewCount,
    required this.dailyCapacity,
    this.operatingHours = const [],
    this.isActive = true,
  });

  factory LocationModel.fromJson(Map<String, dynamic> json) {
    return LocationModel(
      id: json['id'] as String,
      name: json['name'] as String,
      nameAr: json['nameAr'] as String?,
      address: json['address'] as String,
      addressAr: json['addressAr'] as String?,
      latitude: (json['latitude'] as num?)?.toDouble(),
      longitude: (json['longitude'] as num?)?.toDouble(),
      rating: (json['rating'] as num?)?.toDouble(),
      reviewCount: json['reviewCount'] as int?,
      dailyCapacity: json['dailyCapacity'] as int? ?? 50,
      operatingHours: (json['operatingHours'] as List<dynamic>?)
              ?.map((e) => OperatingHours.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      isActive: json['isActive'] as bool? ?? true,
    );
  }
}
