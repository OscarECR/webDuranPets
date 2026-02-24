import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedAdmin = await bcrypt.hash('admin123', 10);
  const hashedVendedor = await bcrypt.hash('vendedor123', 10);
  const hashedCliente = await bcrypt.hash('cliente123', 10);

  // Usuarios y empleados
  const adminUser = await prisma.usuario.upsert({
    where: { email: 'admin@duranpets.com' },
    update: {},
    create: {
      email: 'admin@duranpets.com',
      passwordHash: hashedAdmin,
      rol: 'ADMIN',
      empleado: {
        create: {
          nombres: 'Administrador',
          apellidos: 'Sistema',
          cedula: '9999999999',
          cargo: 'Administrador',
        },
      },
    },
    include: { empleado: true },
  });

  const vendedorUser = await prisma.usuario.upsert({
    where: { email: 'vendedor@duranpets.com' },
    update: {},
    create: {
      email: 'vendedor@duranpets.com',
      passwordHash: hashedVendedor,
      rol: 'VENDEDOR',
      empleado: {
        create: {
          nombres: 'Juan',
          apellidos: 'Vendedor',
          cedula: '1234567890',
          telefono: '0999999999',
          cargo: 'Vendedor',
        },
      },
    },
    include: { empleado: true },
  });

  const clienteUser = await prisma.usuario.upsert({
    where: { email: 'cliente@test.com' },
    update: {},
    create: {
      email: 'cliente@test.com',
      passwordHash: hashedCliente,
      rol: 'CLIENTE',
      cliente: {
        create: {
          nombres: 'María',
          apellidos: 'Cliente',
          cedula: '0987654321',
          telefono: '0988888888',
          direccion: 'Av. Principal 123, Durán',
          mascotas: {
            create: [
              { nombre: 'Firulais', especie: 'perro', raza: 'Criollo', peso: 12, etapa: 'adulto' },
              { nombre: 'Michi', especie: 'gato', raza: 'Persa', peso: 4, etapa: 'adulto' },
            ],
          },
        },
      },
    },
    include: { cliente: { include: { mascotas: true } } },
  });

  // Categorías
  const catAlimento = await prisma.categoria.upsert({
    where: { id: 'cat-alimento' },
    update: {},
    create: { id: 'cat-alimento', nombre: 'Alimento', descripcion: 'Alimento balanceado para mascotas' },
  });
  const catAccesorios = await prisma.categoria.upsert({
    where: { id: 'cat-accesorios' },
    update: {},
    create: { id: 'cat-accesorios', nombre: 'Accesorios', descripcion: 'Accesorios y complementos' },
  });

  // Marcas
  const marca1 = await prisma.marca.upsert({
    where: { id: 'marca-dog-chow' },
    update: {},
    create: { id: 'marca-dog-chow', nombre: 'Dog Chow' },
  });
  const marca2 = await prisma.marca.upsert({
    where: { id: 'marca-purina' },
    update: {},
    create: { id: 'marca-purina', nombre: 'Purina' },
  });
  const marca3 = await prisma.marca.upsert({
    where: { id: 'marca-pedigree' },
    update: {},
    create: { id: 'marca-pedigree', nombre: 'Pedigree' },
  });
  const marca4 = await prisma.marca.upsert({
    where: { id: 'marca-nutrapro' },
    update: {},
    create: { id: 'marca-nutrapro', nombre: 'Nutra Pro' },
  });
  const marca5 = await prisma.marca.upsert({
    where: { id: 'marca-avant' },
    update: {},
    create: { id: 'marca-avant', nombre: 'Avant' },
  });
  const marca6 = await prisma.marca.upsert({
    where: { id: 'marca-proplan' },
    update: {},
    create: { id: 'marca-proplan', nombre: 'Pro Plan' },
  });
  const marca7 = await prisma.marca.upsert({
    where: { id: 'marca-procat' },
    update: {},
    create: { id: 'marca-procat', nombre: 'Procat' },
  });

  // Productos - catálogo extenso (Dog Chow, Purina, Pedigree, Nutra Pro, Avant, Pro Plan, Procat)
  await prisma.producto.upsert({
    where: { codigo: 'DOG-1KG' },
    update: {},
    create: {
      codigo: 'DOG-1KG',
      nombre: 'Dog Chow Adulto 1kg',
      descripcion: 'Alimento para perros adultos',
      precioVenta: 3.5,
      precioCosto: 2.2,
      stock: 50,
      stockMinimo: 10,
      unidad: 'bolsa',
      peso: '1kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca1.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'DOG-3KG' },
    update: {},
    create: {
      codigo: 'DOG-3KG',
      nombre: 'Dog Chow Adulto 3kg',
      descripcion: 'Alimento para perros adultos',
      precioVenta: 9.5,
      precioCosto: 6.0,
      stock: 30,
      stockMinimo: 5,
      unidad: 'bolsa',
      peso: '3kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca1.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PUR-CACHORRO' },
    update: {},
    create: {
      codigo: 'PUR-CACHORRO',
      nombre: 'Purina Cachorro 1kg',
      descripcion: 'Alimento para cachorros',
      precioVenta: 4.0,
      precioCosto: 2.5,
      stock: 25,
      stockMinimo: 5,
      unidad: 'bolsa',
      peso: '1kg',
      etapa: 'cachorro',
      categoriaId: catAlimento.id,
      marcaId: marca2.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PED-15KG' },
    update: {},
    create: {
      codigo: 'PED-15KG',
      nombre: 'Pedigree Adulto 15kg',
      descripcion: 'Alimento para perros adultos, presentación grande',
      precioVenta: 35.0,
      precioCosto: 28.0,
      stock: 15,
      stockMinimo: 3,
      unidad: 'saco',
      peso: '15kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca3.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PUR-ADULT-3' },
    update: {},
    create: {
      codigo: 'PUR-ADULT-3',
      nombre: 'Purina Adulto 3kg',
      descripcion: 'Alimento para perros adultos',
      precioVenta: 10.5,
      precioCosto: 6.5,
      stock: 28,
      stockMinimo: 5,
      unidad: 'bolsa',
      peso: '3kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca2.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PED-CACH-1' },
    update: {},
    create: {
      codigo: 'PED-CACH-1',
      nombre: 'Pedigree Cachorro 1kg',
      descripcion: 'Alimento para cachorros',
      precioVenta: 3.8,
      precioCosto: 2.4,
      stock: 40,
      stockMinimo: 8,
      unidad: 'bolsa',
      peso: '1kg',
      etapa: 'cachorro',
      categoriaId: catAlimento.id,
      marcaId: marca3.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'NPRO-ADULT-4' },
    update: {},
    create: {
      codigo: 'NPRO-ADULT-4',
      nombre: 'Nutra Pro Adulto 4kg',
      descripcion: 'Alimento premium para perros adultos',
      precioVenta: 14.0,
      precioCosto: 9.0,
      stock: 22,
      stockMinimo: 5,
      unidad: 'bolsa',
      peso: '4kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca4.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'NPRO-CACH-2' },
    update: {},
    create: {
      codigo: 'NPRO-CACH-2',
      nombre: 'Nutra Pro Cachorro 2kg',
      descripcion: 'Alimento para cachorros',
      precioVenta: 8.5,
      precioCosto: 5.2,
      stock: 18,
      stockMinimo: 4,
      unidad: 'bolsa',
      peso: '2kg',
      etapa: 'cachorro',
      categoriaId: catAlimento.id,
      marcaId: marca4.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'AVANT-ADULT-3' },
    update: {},
    create: {
      codigo: 'AVANT-ADULT-3',
      nombre: 'Avant Adulto 3kg',
      descripcion: 'Alimento balanceado para perros adultos',
      precioVenta: 9.0,
      precioCosto: 5.8,
      stock: 25,
      stockMinimo: 5,
      unidad: 'bolsa',
      peso: '3kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca5.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PPLAN-ADULT-3' },
    update: {},
    create: {
      codigo: 'PPLAN-ADULT-3',
      nombre: 'Pro Plan Adulto 3kg',
      descripcion: 'Alimento premium Purina Pro Plan',
      precioVenta: 18.0,
      precioCosto: 12.0,
      stock: 20,
      stockMinimo: 4,
      unidad: 'bolsa',
      peso: '3kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca6.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PPLAN-CACH-1' },
    update: {},
    create: {
      codigo: 'PPLAN-CACH-1',
      nombre: 'Pro Plan Cachorro 1kg',
      descripcion: 'Alimento para cachorros Pro Plan',
      precioVenta: 6.5,
      precioCosto: 4.0,
      stock: 30,
      stockMinimo: 6,
      unidad: 'bolsa',
      peso: '1kg',
      etapa: 'cachorro',
      categoriaId: catAlimento.id,
      marcaId: marca6.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PROCAT-1' },
    update: {},
    create: {
      codigo: 'PROCAT-1',
      nombre: 'Procat Gato Adulto 1kg',
      descripcion: 'Alimento para gatos adultos',
      precioVenta: 4.5,
      precioCosto: 2.8,
      stock: 35,
      stockMinimo: 8,
      unidad: 'bolsa',
      peso: '1kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca7.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PROCAT-3' },
    update: {},
    create: {
      codigo: 'PROCAT-3',
      nombre: 'Procat Gato Adulto 3kg',
      descripcion: 'Alimento para gatos adultos, presentación 3kg',
      precioVenta: 12.0,
      precioCosto: 7.5,
      stock: 15,
      stockMinimo: 4,
      unidad: 'bolsa',
      peso: '3kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca7.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'DOG-8KG' },
    update: {},
    create: {
      codigo: 'DOG-8KG',
      nombre: 'Dog Chow Adulto 8kg',
      descripcion: 'Alimento para perros adultos, bolsa 8kg',
      precioVenta: 22.0,
      precioCosto: 15.0,
      stock: 18,
      stockMinimo: 4,
      unidad: 'bolsa',
      peso: '8kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca1.id,
    },
  });
  await prisma.producto.upsert({
    where: { codigo: 'PED-8KG' },
    update: {},
    create: {
      codigo: 'PED-8KG',
      nombre: 'Pedigree Adulto 8kg',
      descripcion: 'Alimento para perros adultos',
      precioVenta: 20.0,
      precioCosto: 13.0,
      stock: 20,
      stockMinimo: 4,
      unidad: 'bolsa',
      peso: '8kg',
      etapa: 'adulto',
      categoriaId: catAlimento.id,
      marcaId: marca3.id,
    },
  });

  // Proveedor de ejemplo
  await prisma.proveedor.upsert({
    where: { id: 'prov-1' },
    update: {},
    create: {
      id: 'prov-1',
      ruc: '1791234567001',
      nombre: 'Distribuidora Mascotas Ecuador',
      contacto: 'Carlos Pérez',
      telefono: '02-2345678',
      email: 'ventas@distrimascotas.ec',
      direccion: 'Guayaquil',
    },
  });

  console.log('Seed ejecutado correctamente.');
  console.log('Usuarios: admin@duranpets.com / vendedor@duranpets.com / cliente@test.com');
  console.log('Contraseñas: admin123 / vendedor123 / cliente123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
