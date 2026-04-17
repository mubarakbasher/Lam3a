import 'package:dio/dio.dart';
import '../models/job_model.dart';
import 'api_client.dart';

class JobsApi {
  final ApiClient _api;

  JobsApi(this._api);

  Future<List<JobModel>> getTodayJobs() async {
    final response = await _api.get('/staff/jobs/today');
    final list = response.data as List<dynamic>;
    return list
        .map((e) => JobModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<JobModel>> getMyJobs({String? status}) async {
    final response = await _api.get('/staff/jobs/mine', queryParameters: {
      if (status != null) 'status': status,
    });
    final list = response.data as List<dynamic>;
    return list
        .map((e) => JobModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<JobModel> getJob(String id) async {
    final response = await _api.get('/staff/jobs/$id');
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<JobModel> assignToSelf(String jobId) async {
    final response = await _api.post('/staff/jobs/$jobId/assign');
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<JobModel> startJob(String jobId) async {
    final response = await _api.patch('/staff/jobs/$jobId/start');
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<JobModel> completeJob(String jobId) async {
    final response = await _api.patch('/staff/jobs/$jobId/complete');
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<JobModel> updateJobNotes(String jobId, String notes) async {
    final response = await _api.patch('/staff/jobs/$jobId', data: {
      'notes': notes,
    });
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<JobModel> addJobPhotos(String jobId, List<String> photoPaths) async {
    final formData = FormData();
    for (final path in photoPaths) {
      formData.files.add(MapEntry(
        'photos',
        await MultipartFile.fromFile(path),
      ));
    }
    final response = await _api.upload('/staff/jobs/$jobId/photos', formData);
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<JobModel> flagIssue(String jobId, String note) async {
    final response = await _api.post('/staff/jobs/$jobId/flag', data: {
      'note': note,
    });
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<JobModel> createWalkIn({
    required String customerName,
    String? customerPhone,
    required String vehicleMake,
    required String vehicleModel,
    required String vehicleColor,
    required String vehiclePlate,
    required String serviceId,
  }) async {
    final response = await _api.post('/staff/jobs/walk-in', data: {
      'customerName': customerName,
      'customerPhone': customerPhone,
      'vehicleMake': vehicleMake,
      'vehicleModel': vehicleModel,
      'vehicleColor': vehicleColor,
      'vehiclePlate': vehiclePlate,
      'serviceId': serviceId,
    });
    return JobModel.fromJson(response.data as Map<String, dynamic>);
  }
}
