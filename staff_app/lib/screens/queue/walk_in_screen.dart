import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../providers/jobs_provider.dart';
import '../../utils/validators.dart';

class WalkInScreen extends ConsumerStatefulWidget {
  const WalkInScreen({super.key});

  @override
  ConsumerState<WalkInScreen> createState() => _WalkInScreenState();
}

class _WalkInScreenState extends ConsumerState<WalkInScreen> {
  final _formKey = GlobalKey<FormState>();
  final _customerNameCtrl = TextEditingController();
  final _customerPhoneCtrl = TextEditingController();
  final _vehicleMakeCtrl = TextEditingController();
  final _vehicleModelCtrl = TextEditingController();
  final _vehicleColorCtrl = TextEditingController();
  final _vehiclePlateCtrl = TextEditingController();
  String _selectedServiceId = '';

  // Hardcoded services for now; in production, fetch from API
  final _services = [
    {'id': 'basic', 'name': 'Basic Wash'},
    {'id': 'premium', 'name': 'Premium Wash'},
    {'id': 'full_detail', 'name': 'Full Detail'},
    {'id': 'interior', 'name': 'Interior Only'},
  ];

  @override
  void initState() {
    super.initState();
    _selectedServiceId = _services.first['id']!;
  }

  @override
  void dispose() {
    _customerNameCtrl.dispose();
    _customerPhoneCtrl.dispose();
    _vehicleMakeCtrl.dispose();
    _vehicleModelCtrl.dispose();
    _vehicleColorCtrl.dispose();
    _vehiclePlateCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    try {
      await ref.read(jobActionProvider.notifier).createWalkIn(
            customerName: _customerNameCtrl.text.trim(),
            customerPhone: _customerPhoneCtrl.text.trim().isEmpty
                ? null
                : _customerPhoneCtrl.text.trim(),
            vehicleMake: _vehicleMakeCtrl.text.trim(),
            vehicleModel: _vehicleModelCtrl.text.trim(),
            vehicleColor: _vehicleColorCtrl.text.trim(),
            vehiclePlate: _vehiclePlateCtrl.text.trim(),
            serviceId: _selectedServiceId,
          );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Walk-in added to queue')),
        );
        context.pop();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed: $e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final actionState = ref.watch(jobActionProvider);
    final isLoading = actionState is AsyncLoading;

    return Scaffold(
      appBar: AppBar(title: const Text('Add Walk-in')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'Customer Info',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _customerNameCtrl,
                validator: (v) => Validators.required(v, 'Customer name'),
                decoration: const InputDecoration(
                  labelText: 'Customer Name *',
                  prefixIcon: Icon(Icons.person_outline),
                ),
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _customerPhoneCtrl,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(
                  labelText: 'Phone (optional)',
                  prefixIcon: Icon(Icons.phone_outlined),
                ),
              ),
              const SizedBox(height: 24),
              Text(
                'Vehicle Info',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _vehicleMakeCtrl,
                      validator: (v) => Validators.required(v, 'Make'),
                      decoration: const InputDecoration(labelText: 'Make *'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextFormField(
                      controller: _vehicleModelCtrl,
                      validator: (v) => Validators.required(v, 'Model'),
                      decoration: const InputDecoration(labelText: 'Model *'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _vehicleColorCtrl,
                      validator: (v) => Validators.required(v, 'Color'),
                      decoration: const InputDecoration(labelText: 'Color *'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextFormField(
                      controller: _vehiclePlateCtrl,
                      validator: (v) => Validators.required(v, 'Plate'),
                      decoration:
                          const InputDecoration(labelText: 'Plate Number *'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              Text(
                'Service',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                value: _selectedServiceId,
                decoration: const InputDecoration(
                  labelText: 'Wash Type',
                  prefixIcon: Icon(Icons.local_car_wash),
                ),
                items: _services
                    .map((s) => DropdownMenuItem(
                          value: s['id'],
                          child: Text(s['name']!),
                        ))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setState(() => _selectedServiceId = v);
                },
              ),
              const SizedBox(height: 32),
              ElevatedButton(
                onPressed: isLoading ? null : _submit,
                child: isLoading
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Text('Add to Queue'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
