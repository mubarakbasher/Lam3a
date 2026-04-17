import 'package:dio/dio.dart';
import 'package:image_picker/image_picker.dart';
import '../models/user_model.dart';
import 'api_client.dart';

class ProfileService {
  final ApiClient _api;

  ProfileService(this._api);

  Future<UserModel> getProfile() async {
    final response = await _api.get('/customers/profile');
    return UserModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<UserModel> updateProfile({
    String? firstName,
    String? lastName,
    String? phone,
    String? email,
  }) async {
    final response = await _api.patch('/customers/profile', data: {
      if (firstName != null) 'firstName': firstName,
      if (lastName != null) 'lastName': lastName,
      if (phone != null) 'phone': phone,
      if (email != null) 'email': email,
    });
    return UserModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<String> uploadProfilePhoto(XFile photo) async {
    final formData = FormData.fromMap({
      'file': await MultipartFile.fromFile(
        photo.path,
        filename: photo.name,
      ),
    });
    final response = await _api.upload('/customers/profile/photo', formData);
    return (response.data as Map<String, dynamic>)['url'] as String;
  }
}
