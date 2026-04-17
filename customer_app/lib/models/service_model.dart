class ServiceAddon {
  final String id;
  final String name;
  final String? nameAr;
  final double price;
  final String? description;

  ServiceAddon({
    required this.id,
    required this.name,
    this.nameAr,
    required this.price,
    this.description,
  });

  factory ServiceAddon.fromJson(Map<String, dynamic> json) {
    return ServiceAddon(
      id: json['id'] as String,
      name: json['name'] as String,
      nameAr: json['nameAr'] as String?,
      price: (json['price'] as num).toDouble(),
      description: json['description'] as String?,
    );
  }
}

class ServiceModel {
  final String id;
  final String name;
  final String? nameAr;
  final String? description;
  final String? descriptionAr;
  final double price;
  final int durationMinutes;
  final String? category;
  final String? imageUrl;
  final List<ServiceAddon> addOns;
  final bool isActive;

  ServiceModel({
    required this.id,
    required this.name,
    this.nameAr,
    this.description,
    this.descriptionAr,
    required this.price,
    required this.durationMinutes,
    this.category,
    this.imageUrl,
    this.addOns = const [],
    this.isActive = true,
  });

  factory ServiceModel.fromJson(Map<String, dynamic> json) {
    return ServiceModel(
      id: json['id'] as String,
      name: json['name'] as String,
      nameAr: json['nameAr'] as String?,
      description: json['description'] as String?,
      descriptionAr: json['descriptionAr'] as String?,
      price: (json['price'] as num).toDouble(),
      durationMinutes: json['durationMinutes'] as int,
      category: json['category'] as String?,
      imageUrl: json['imageUrl'] as String?,
      addOns: (json['addOns'] as List<dynamic>?)
              ?.map((e) => ServiceAddon.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      isActive: json['isActive'] as bool? ?? true,
    );
  }
}
