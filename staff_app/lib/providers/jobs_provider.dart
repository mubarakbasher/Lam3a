import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/job_model.dart';
import 'providers.dart';

final todayJobsProvider = FutureProvider<List<JobModel>>((ref) async {
  return ref.read(jobsApiProvider).getTodayJobs();
});

final myJobsProvider =
    FutureProvider.family<List<JobModel>, String?>((ref, status) async {
  return ref.read(jobsApiProvider).getMyJobs(status: status);
});

final jobDetailProvider =
    FutureProvider.family<JobModel, String>((ref, id) async {
  return ref.read(jobsApiProvider).getJob(id);
});

class JobActionNotifier extends StateNotifier<AsyncValue<void>> {
  final Ref _ref;

  JobActionNotifier(this._ref) : super(const AsyncData(null));

  Future<JobModel> assignToSelf(String jobId) async {
    state = const AsyncLoading();
    try {
      final job = await _ref.read(jobsApiProvider).assignToSelf(jobId);
      state = const AsyncData(null);
      _ref.invalidate(todayJobsProvider);
      _ref.invalidate(myJobsProvider);
      return job;
    } catch (e, st) {
      state = AsyncError(e, st);
      rethrow;
    }
  }

  Future<JobModel> startJob(String jobId) async {
    state = const AsyncLoading();
    try {
      final job = await _ref.read(jobsApiProvider).startJob(jobId);
      state = const AsyncData(null);
      _ref.invalidate(todayJobsProvider);
      _ref.invalidate(myJobsProvider);
      return job;
    } catch (e, st) {
      state = AsyncError(e, st);
      rethrow;
    }
  }

  Future<JobModel> completeJob(String jobId) async {
    state = const AsyncLoading();
    try {
      final job = await _ref.read(jobsApiProvider).completeJob(jobId);
      state = const AsyncData(null);
      _ref.invalidate(todayJobsProvider);
      _ref.invalidate(myJobsProvider);
      return job;
    } catch (e, st) {
      state = AsyncError(e, st);
      rethrow;
    }
  }

  Future<void> updateNotes(String jobId, String notes) async {
    await _ref.read(jobsApiProvider).updateJobNotes(jobId, notes);
    _ref.invalidate(jobDetailProvider);
  }

  Future<void> addPhotos(String jobId, List<String> paths) async {
    await _ref.read(jobsApiProvider).addJobPhotos(jobId, paths);
    _ref.invalidate(jobDetailProvider);
  }

  Future<void> flagIssue(String jobId, String note) async {
    await _ref.read(jobsApiProvider).flagIssue(jobId, note);
    _ref.invalidate(jobDetailProvider);
    _ref.invalidate(todayJobsProvider);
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
    state = const AsyncLoading();
    try {
      final job = await _ref.read(jobsApiProvider).createWalkIn(
            customerName: customerName,
            customerPhone: customerPhone,
            vehicleMake: vehicleMake,
            vehicleModel: vehicleModel,
            vehicleColor: vehicleColor,
            vehiclePlate: vehiclePlate,
            serviceId: serviceId,
          );
      state = const AsyncData(null);
      _ref.invalidate(todayJobsProvider);
      return job;
    } catch (e, st) {
      state = AsyncError(e, st);
      rethrow;
    }
  }
}

final jobActionProvider =
    StateNotifierProvider<JobActionNotifier, AsyncValue<void>>(
  (ref) => JobActionNotifier(ref),
);
