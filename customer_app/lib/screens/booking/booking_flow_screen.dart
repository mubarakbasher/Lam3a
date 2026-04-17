import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../models/booking_model.dart';
import '../../models/location_model.dart';
import '../../models/service_model.dart';
import '../../models/vehicle_model.dart';
import '../../providers/bookings_provider.dart';
import '../../providers/locations_provider.dart';
import '../../providers/services_provider.dart';
import '../../providers/vehicles_provider.dart';
import '../../providers/loyalty_provider.dart';
import '../../theme/app_theme.dart';

class BookingFlowScreen extends ConsumerStatefulWidget {
  final String? preselectedServiceId;

  const BookingFlowScreen({super.key, this.preselectedServiceId});

  @override
  ConsumerState<BookingFlowScreen> createState() => _BookingFlowScreenState();
}

class _BookingFlowScreenState extends ConsumerState<BookingFlowScreen> {
  int _step = 0;
  LocationModel? _selectedLocation;
  ServiceModel? _selectedService;
  List<ServiceAddon> _selectedAddOns = [];
  DateTime? _selectedDate;
  String? _selectedTimeSlot;
  VehicleModel? _selectedVehicle;
  bool _submitting = false;
  int _pointsToRedeem = 0;
  double _loyaltyDiscount = 0;

  final _steps = const ['Branch', 'Service', 'Date', 'Vehicle', 'Confirm'];

  double get _basePrice {
    double total = _selectedService?.price ?? 0;
    for (final addon in _selectedAddOns) {
      total += addon.price;
    }
    return total;
  }

  double get _totalPrice => _basePrice - _loyaltyDiscount;

  Future<void> _submit() async {
    if (_selectedLocation == null ||
        _selectedService == null ||
        _selectedDate == null ||
        _selectedTimeSlot == null ||
        _selectedVehicle == null) return;

    setState(() => _submitting = true);
    try {
      final booking = BookingModel(
        id: '',
        serviceId: _selectedService!.id,
        serviceName: _selectedService!.name,
        locationId: _selectedLocation!.id,
        locationName: _selectedLocation!.name,
        vehicleId: _selectedVehicle!.id,
        vehicleName: _selectedVehicle!.displayName,
        date: _selectedDate!,
        timeSlot: _selectedTimeSlot!,
        status: BookingStatus.pending,
        totalPrice: _totalPrice,
        addOnIds: _selectedAddOns.map((a) => a.id).toList(),
        loyaltyPointsToRedeem: _pointsToRedeem,
        createdAt: DateTime.now(),
      );

      final created =
          await ref.read(bookingsProvider.notifier).createBooking(booking);
      if (mounted) {
        context.go('/booking-confirmed/${created.id}');
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to create booking')),
        );
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_steps[_step]),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () {
            if (_step > 0) {
              setState(() => _step--);
            } else {
              context.pop();
            }
          },
        ),
      ),
      body: Column(
        children: [
          // Step indicator
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
            child: Row(
              children: List.generate(_steps.length, (i) {
                return Expanded(
                  child: Container(
                    height: 4,
                    margin: const EdgeInsets.symmetric(horizontal: 2),
                    decoration: BoxDecoration(
                      color: i <= _step
                          ? AppTheme.primaryBlue
                          : AppTheme.dividerColor,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                );
              }),
            ),
          ),
          Expanded(
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 200),
              child: _buildStep(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStep() {
    switch (_step) {
      case 0:
        return _buildBranchStep();
      case 1:
        return _buildServiceStep();
      case 2:
        return _buildDateStep();
      case 3:
        return _buildVehicleStep();
      case 4:
        return _buildConfirmStep();
      default:
        return const SizedBox.shrink();
    }
  }

  Widget _buildBranchStep() {
    final locationsAsync = ref.watch(locationsProvider);
    return locationsAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (e, _) => Center(child: Text('Error: $e')),
      data: (locations) => ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: locations.length,
        itemBuilder: (context, index) {
          final loc = locations[index];
          final selected = _selectedLocation?.id == loc.id;
          return Card(
            margin: const EdgeInsets.only(bottom: 8),
            color: selected ? AppTheme.primaryBlue.withValues(alpha: 0.08) : null,
            child: ListTile(
              leading: const Icon(Icons.location_on),
              title: Text(loc.name),
              subtitle: Text(loc.address),
              trailing: selected
                  ? const Icon(Icons.check_circle, color: AppTheme.primaryBlue)
                  : null,
              onTap: () {
                setState(() {
                  _selectedLocation = loc;
                  _step = 1;
                });
              },
            ),
          );
        },
      ),
    );
  }

  Widget _buildServiceStep() {
    final servicesAsync =
        ref.watch(servicesProvider(_selectedLocation?.id));
    return servicesAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (e, _) => Center(child: Text('Error: $e')),
      data: (services) => ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: services.length,
        itemBuilder: (context, index) {
          final svc = services[index];
          final selected = _selectedService?.id == svc.id;
          return Card(
            margin: const EdgeInsets.only(bottom: 8),
            color: selected ? AppTheme.primaryBlue.withValues(alpha: 0.08) : null,
            child: ListTile(
              leading: const Icon(Icons.local_car_wash),
              title: Text(svc.name),
              subtitle: Text(
                  '${svc.durationMinutes} min • EGP ${svc.price.toStringAsFixed(0)}'),
              trailing: selected
                  ? const Icon(Icons.check_circle, color: AppTheme.primaryBlue)
                  : null,
              onTap: () {
                setState(() {
                  _selectedService = svc;
                  _selectedAddOns = [];
                  _step = 2;
                });
              },
            ),
          );
        },
      ),
    );
  }

  Widget _buildDateStep() {
    final now = DateTime.now();
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          CalendarDatePicker(
            initialDate: _selectedDate ?? now,
            firstDate: now,
            lastDate: now.add(const Duration(days: 30)),
            onDateChanged: (date) => setState(() {
              _selectedDate = date;
              _selectedTimeSlot = null;
            }),
          ),
          if (_selectedDate != null) ...[
            const SizedBox(height: 16),
            Text('Available Times',
                style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            if (_selectedLocation != null && _selectedService != null)
              _buildTimeSlots(),
          ],
        ],
      ),
    );
  }

  Widget _buildTimeSlots() {
    final slotsAsync = ref.watch(availableSlotsProvider((
      locationId: _selectedLocation!.id,
      date: DateFormat('yyyy-MM-dd').format(_selectedDate!),
      serviceId: _selectedService!.id,
    )));

    return slotsAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (_, __) => const Text('Failed to load time slots'),
      data: (slots) {
        if (slots.isEmpty) {
          return const Text('No available slots for this date');
        }
        return Wrap(
          spacing: 8,
          runSpacing: 8,
          children: slots.map((slot) {
            final selected = _selectedTimeSlot == slot;
            return ChoiceChip(
              label: Text(slot),
              selected: selected,
              onSelected: (sel) {
                setState(() {
                  _selectedTimeSlot = sel ? slot : null;
                  if (sel) _step = 3;
                });
              },
            );
          }).toList(),
        );
      },
    );
  }

  Widget _buildVehicleStep() {
    final vehiclesAsync = ref.watch(vehiclesProvider);
    return vehiclesAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (e, _) => Center(child: Text('Error: $e')),
      data: (vehicles) {
        if (vehicles.isEmpty) {
          return Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text('No vehicles added'),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () => context.push('/vehicles/add'),
                  child: const Text('Add Vehicle'),
                ),
              ],
            ),
          );
        }
        return ListView.builder(
          padding: const EdgeInsets.all(16),
          itemCount: vehicles.length,
          itemBuilder: (context, index) {
            final v = vehicles[index];
            final selected = _selectedVehicle?.id == v.id;
            return Card(
              margin: const EdgeInsets.only(bottom: 8),
              color:
                  selected ? AppTheme.primaryBlue.withValues(alpha: 0.08) : null,
              child: ListTile(
                leading: const Icon(Icons.directions_car),
                title: Text(v.displayName),
                subtitle: Text('${v.color} • ${v.plateNumber}'),
                trailing: selected
                    ? const Icon(Icons.check_circle,
                        color: AppTheme.primaryBlue)
                    : null,
                onTap: () {
                  setState(() {
                    _selectedVehicle = v;
                    _step = 4;
                  });
                },
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildConfirmStep() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Booking Summary',
              style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 24),
          _summaryRow('Branch', _selectedLocation?.name ?? '-'),
          _summaryRow('Service', _selectedService?.name ?? '-'),
          _summaryRow(
            'Date',
            _selectedDate != null
                ? DateFormat('EEE, MMM d, yyyy').format(_selectedDate!)
                : '-',
          ),
          _summaryRow('Time', _selectedTimeSlot ?? '-'),
          _summaryRow('Vehicle', _selectedVehicle?.displayName ?? '-'),
          if (_selectedAddOns.isNotEmpty)
            _summaryRow(
                'Add-ons', _selectedAddOns.map((a) => a.name).join(', ')),
          const Divider(height: 32),
          // Loyalty points redemption
          ref.watch(customerLoyaltyProvider).when(
            loading: () => const SizedBox.shrink(),
            error: (_, __) => const SizedBox.shrink(),
            data: (loyalty) {
              if (!loyalty.isEnabled ||
                  loyalty.points < loyalty.redemptionRules.minimumPointsToRedeem) {
                return const SizedBox.shrink();
              }
              final rules = loyalty.redemptionRules;
              final maxDiscount = _basePrice * rules.maxRedemptionPercentage / 100;
              final maxPointsByBalance = loyalty.points;
              final maxPointsByDiscount =
                  (maxDiscount * rules.pointsPerCurrencyDiscount).floor();
              final maxPoints = maxPointsByBalance < maxPointsByDiscount
                  ? maxPointsByBalance
                  : maxPointsByDiscount;

              return Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.stars,
                          size: 20, color: AppTheme.accentGreen),
                      const SizedBox(width: 8),
                      const Text('Use Loyalty Points',
                          style: TextStyle(fontWeight: FontWeight.w600)),
                      const Spacer(),
                      Text('${loyalty.points} available',
                          style: TextStyle(
                              color: AppTheme.textSecondary, fontSize: 12)),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Slider(
                    value: _pointsToRedeem.toDouble(),
                    min: 0,
                    max: maxPoints.toDouble(),
                    divisions: maxPoints > 0 ? (maxPoints ~/ 10).clamp(1, 100) : 1,
                    label: '$_pointsToRedeem pts',
                    onChanged: (val) {
                      setState(() {
                        _pointsToRedeem = val.round();
                        _loyaltyDiscount = _pointsToRedeem /
                            rules.pointsPerCurrencyDiscount;
                        if (_loyaltyDiscount > maxDiscount) {
                          _loyaltyDiscount = maxDiscount;
                        }
                      });
                    },
                  ),
                  if (_pointsToRedeem > 0)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: Text(
                        'Redeeming $_pointsToRedeem points for EGP ${_loyaltyDiscount.toStringAsFixed(0)} off',
                        style: TextStyle(
                          color: AppTheme.accentGreen,
                          fontWeight: FontWeight.w500,
                          fontSize: 13,
                        ),
                      ),
                    ),
                  const Divider(height: 24),
                ],
              );
            },
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Total',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              Text(
                'EGP ${_totalPrice.toStringAsFixed(0)}',
                style: const TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: AppTheme.primaryBlue,
                ),
              ),
            ],
          ),
          const SizedBox(height: 32),
          ElevatedButton(
            onPressed: _submitting ? null : _submit,
            child: _submitting
                ? const SizedBox(
                    height: 20,
                    width: 20,
                    child: CircularProgressIndicator(
                        strokeWidth: 2, color: Colors.white),
                  )
                : const Text('Confirm Booking'),
          ),
        ],
      ),
    );
  }

  Widget _summaryRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: TextStyle(color: AppTheme.textSecondary)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w500)),
        ],
      ),
    );
  }
}
