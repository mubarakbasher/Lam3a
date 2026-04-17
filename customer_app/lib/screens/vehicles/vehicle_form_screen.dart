import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../models/vehicle_model.dart';
import '../../providers/vehicles_provider.dart';
import '../../utils/validators.dart';

class VehicleFormScreen extends ConsumerStatefulWidget {
  final String? vehicleId;

  const VehicleFormScreen({super.key, this.vehicleId});

  @override
  ConsumerState<VehicleFormScreen> createState() => _VehicleFormScreenState();
}

class _VehicleFormScreenState extends ConsumerState<VehicleFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _makeController = TextEditingController();
  final _modelController = TextEditingController();
  final _colorController = TextEditingController();
  final _plateController = TextEditingController();
  final _yearController = TextEditingController();
  bool _saving = false;

  bool get isEditing => widget.vehicleId != null;

  @override
  void initState() {
    super.initState();
    if (isEditing) {
      final vehicles = ref.read(vehiclesProvider).value ?? [];
      final vehicle = vehicles.where((v) => v.id == widget.vehicleId).firstOrNull;
      if (vehicle != null) {
        _makeController.text = vehicle.make;
        _modelController.text = vehicle.model;
        _colorController.text = vehicle.color;
        _plateController.text = vehicle.plateNumber;
        if (vehicle.year != null) _yearController.text = vehicle.year.toString();
      }
    }
  }

  @override
  void dispose() {
    _makeController.dispose();
    _modelController.dispose();
    _colorController.dispose();
    _plateController.dispose();
    _yearController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _saving = true);

    final vehicle = VehicleModel(
      id: widget.vehicleId ?? '',
      make: _makeController.text.trim(),
      model: _modelController.text.trim(),
      color: _colorController.text.trim(),
      plateNumber: _plateController.text.trim(),
      year: _yearController.text.isNotEmpty
          ? int.tryParse(_yearController.text)
          : null,
    );

    try {
      if (isEditing) {
        await ref
            .read(vehiclesProvider.notifier)
            .updateVehicle(widget.vehicleId!, vehicle);
      } else {
        await ref.read(vehiclesProvider.notifier).addVehicle(vehicle);
      }
      if (mounted) context.pop();
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
              content:
                  Text('Failed to ${isEditing ? "update" : "add"} vehicle')),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(isEditing ? 'Edit Vehicle' : 'Add Vehicle'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextFormField(
                controller: _makeController,
                textInputAction: TextInputAction.next,
                validator: (v) => Validators.required(v, 'Make'),
                textCapitalization: TextCapitalization.words,
                decoration: const InputDecoration(
                  labelText: 'Make',
                  hintText: 'e.g., Toyota',
                  prefixIcon: Icon(Icons.directions_car),
                ),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _modelController,
                textInputAction: TextInputAction.next,
                validator: (v) => Validators.required(v, 'Model'),
                textCapitalization: TextCapitalization.words,
                decoration: const InputDecoration(
                  labelText: 'Model',
                  hintText: 'e.g., Corolla',
                  prefixIcon: Icon(Icons.car_repair),
                ),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _colorController,
                textInputAction: TextInputAction.next,
                validator: (v) => Validators.required(v, 'Color'),
                textCapitalization: TextCapitalization.words,
                decoration: const InputDecoration(
                  labelText: 'Color',
                  hintText: 'e.g., White',
                  prefixIcon: Icon(Icons.palette),
                ),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _plateController,
                textInputAction: TextInputAction.next,
                validator: Validators.plateNumber,
                textCapitalization: TextCapitalization.characters,
                decoration: const InputDecoration(
                  labelText: 'Plate Number',
                  hintText: 'e.g., ABC 1234',
                  prefixIcon: Icon(Icons.pin),
                ),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _yearController,
                keyboardType: TextInputType.number,
                textInputAction: TextInputAction.done,
                decoration: const InputDecoration(
                  labelText: 'Year (optional)',
                  hintText: 'e.g., 2022',
                  prefixIcon: Icon(Icons.calendar_today),
                ),
              ),
              const SizedBox(height: 32),
              ElevatedButton(
                onPressed: _saving ? null : _save,
                child: _saving
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : Text(isEditing ? 'Update Vehicle' : 'Add Vehicle'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
