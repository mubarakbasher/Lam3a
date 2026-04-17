import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/booking_model.dart';
import 'providers.dart';

class BookingsNotifier extends StateNotifier<AsyncValue<List<BookingModel>>> {
  final Ref _ref;

  BookingsNotifier(this._ref) : super(const AsyncValue.loading()) {
    loadBookings();
  }

  Future<void> loadBookings() async {
    state = const AsyncValue.loading();
    try {
      final bookings = await _ref.read(bookingsApiProvider).getBookings();
      state = AsyncValue.data(bookings);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<BookingModel> createBooking(BookingModel booking) async {
    final created =
        await _ref.read(bookingsApiProvider).createBooking(booking);
    final list = state.value ?? [];
    state = AsyncValue.data([created, ...list]);
    return created;
  }

  Future<void> cancelBooking(String id, {String? reason}) async {
    await _ref.read(bookingsApiProvider).cancelBooking(id, reason: reason);
    final list = state.value ?? [];
    state = AsyncValue.data(
      list.map((b) {
        if (b.id == id) {
          return BookingModel(
            id: b.id,
            serviceId: b.serviceId,
            serviceName: b.serviceName,
            locationId: b.locationId,
            locationName: b.locationName,
            vehicleId: b.vehicleId,
            vehicleName: b.vehicleName,
            date: b.date,
            timeSlot: b.timeSlot,
            status: BookingStatus.cancelled,
            totalPrice: b.totalPrice,
            addOnIds: b.addOnIds,
            notes: b.notes,
            createdAt: b.createdAt,
          );
        }
        return b;
      }).toList(),
    );
  }

  Future<void> reschedule(
    String id, {
    required String date,
    required String timeSlot,
  }) async {
    final updated = await _ref
        .read(bookingsApiProvider)
        .reschedule(id, date: date, timeSlot: timeSlot);
    final list = state.value ?? [];
    state = AsyncValue.data(
      list.map((b) => b.id == id ? updated : b).toList(),
    );
  }
}

final bookingsProvider =
    StateNotifierProvider<BookingsNotifier, AsyncValue<List<BookingModel>>>(
  (ref) => BookingsNotifier(ref),
);

final availableSlotsProvider =
    FutureProvider.family<List<String>, ({String locationId, String date, String serviceId})>(
  (ref, params) async {
    return ref.watch(bookingsApiProvider).getAvailableSlots(
          locationId: params.locationId,
          date: params.date,
          serviceId: params.serviceId,
        );
  },
);
