import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../models/booking_model.dart';
import '../../providers/bookings_provider.dart';
import '../../theme/app_theme.dart';

class BookingDetailScreen extends ConsumerWidget {
  final String bookingId;

  const BookingDetailScreen({super.key, required this.bookingId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final bookingsAsync = ref.watch(bookingsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Booking Details')),
      body: bookingsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (bookings) {
          final booking =
              bookings.where((b) => b.id == bookingId).firstOrNull;
          if (booking == null) {
            return const Center(child: Text('Booking not found'));
          }

          return SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        _row('Status', booking.status.displayName),
                        _row('Service', booking.serviceName ?? '-'),
                        _row('Branch', booking.locationName ?? '-'),
                        _row(
                          'Date',
                          DateFormat('EEEE, MMMM d, yyyy')
                              .format(booking.date),
                        ),
                        _row('Time', booking.timeSlot),
                        _row('Vehicle', booking.vehicleName ?? '-'),
                        const Divider(),
                        _row(
                          'Total',
                          'EGP ${booking.totalPrice.toStringAsFixed(0)}',
                          bold: true,
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 24),
                if (booking.canReschedule)
                  OutlinedButton.icon(
                    onPressed: () =>
                        context.push('/bookings/${booking.id}/reschedule'),
                    icon: const Icon(Icons.schedule),
                    label: const Text('Reschedule'),
                  ),
                if (booking.canCancel) ...[
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: () => _cancelBooking(context, ref, booking),
                    icon: const Icon(Icons.cancel_outlined),
                    label: const Text('Cancel Booking'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppTheme.errorRed,
                      side: const BorderSide(color: AppTheme.errorRed),
                    ),
                  ),
                ],
              ],
            ),
          );
        },
      ),
    );
  }

  Future<void> _cancelBooking(
      BuildContext context, WidgetRef ref, BookingModel booking) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Cancel Booking'),
        content: const Text('Are you sure you want to cancel this booking?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('No'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: TextButton.styleFrom(foregroundColor: AppTheme.errorRed),
            child: const Text('Yes, Cancel'),
          ),
        ],
      ),
    );
    if (confirmed == true) {
      await ref.read(bookingsProvider.notifier).cancelBooking(booking.id);
    }
  }

  Widget _row(String label, String value, {bool bold = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: TextStyle(color: AppTheme.textSecondary)),
          Text(
            value,
            style: TextStyle(
              fontWeight: bold ? FontWeight.bold : FontWeight.w500,
              color: bold ? AppTheme.primaryBlue : null,
            ),
          ),
        ],
      ),
    );
  }
}
