class VehicleModel {
  final String id;
  final String make;
  final String model;
  final String color;
  final String plateNumber;
  final int? year;
  final String? imageUrl;
  final bool isDefault;

  VehicleModel({
    required this.id,
    required this.make,
    required this.model,
    required this.color,
    required this.plateNumber,
    this.year,
    this.imageUrl,
    this.isDefault = false,
  });

  String get displayName => '$make $model';

  factory VehicleModel.fromJson(Map<String, dynamic> json) {
    return VehicleModel(
      id: json['id'] as String,
      make: json['make'] as String,
      model: json['model'] as String,
      color: json['color'] as String,
      plateNumber: json['plateNumber'] as String,
      year: json['year'] as int?,
      imageUrl: json['imageUrl'] as String?,
      isDefault: json['isDefault'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'make': make,
      'model': model,
      'color': color,
      'plateNumber': plateNumber,
      if (year != null) 'year': year,
      'isDefault': isDefault,
    };
  }

  VehicleModel copyWith({
    String? make,
    String? model,
    String? color,
    String? plateNumber,
    int? year,
    String? imageUrl,
    bool? isDefault,
  }) {
    return VehicleModel(
      id: id,
      make: make ?? this.make,
      model: model ?? this.model,
      color: color ?? this.color,
      plateNumber: plateNumber ?? this.plateNumber,
      year: year ?? this.year,
      imageUrl: imageUrl ?? this.imageUrl,
      isDefault: isDefault ?? this.isDefault,
    );
  }
}
