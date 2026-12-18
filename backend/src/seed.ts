import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { subDays, format } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding IndustryFlow demo data...\n');

  // Create demo business
  const business = await prisma.business.upsert({
    where: { id: 'demo-business-id' },
    update: {},
    create: { id: 'demo-business-id', name: 'Apex Retail & Distribution', industry: 'Retail', location: 'New York, NY', ownerName: 'Alex Morgan' },
  });

  // Create demo users
  const adminPw = await bcrypt.hash('Demo@12345', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'demo@industryflow.com' },
    update: {},
    create: { id: 'demo-user-id', name: 'Alex Morgan', email: 'demo@industryflow.com', password: adminPw, role: 'ADMIN', businessId: business.id },
  });

  await prisma.user.upsert({
    where: { email: 'manager@industryflow.com' },
    update: {},
    create: { name: 'Sarah Johnson', email: 'manager@industryflow.com', password: await bcrypt.hash('Manager@123', 10), role: 'MANAGER', businessId: business.id },
  });

  console.log('✅ Demo accounts created:');
  console.log('   📧 demo@industryflow.com  |  🔑 Demo@12345  (Admin)');
  console.log('   📧 manager@industryflow.com  |  🔑 Manager@123  (Manager)\n');

  // Suppliers
  const supplierData = [
    { name: 'TechSource Global', contactName: 'Mike Chen', email: 'mike@techsource.com', phone: '+1-555-0101', address: '123 Tech Park, San Jose, CA' },
    { name: 'Fashion Forward Co.', contactName: 'Lisa Park', email: 'lisa@fashionfwd.com', phone: '+1-555-0102', address: '456 Style Ave, Los Angeles, CA' },
    { name: 'HomeGoods Wholesale', contactName: 'Tom Wilson', email: 'tom@homegoods.com', phone: '+1-555-0103', address: '789 Commerce St, Chicago, IL' },
    { name: 'ElectroMax Supply', contactName: 'James Lee', email: 'james@electromax.com', phone: '+1-555-0104', address: '321 Industrial Blvd, Austin, TX' },
    { name: 'Prime Distribution Ltd', contactName: 'Anna Smith', email: 'anna@primedist.com', phone: '+1-555-0105', address: '654 Warehouse Row, Houston, TX' },
    { name: 'Nexus Trading Corp', contactName: 'David Brown', email: 'david@nexustrading.com', phone: '+1-555-0106', address: '987 Trade Center, Miami, FL' },
  ];

  const suppliers = await Promise.all(supplierData.map(s =>
    prisma.supplier.upsert({ where: { id: `supplier-${s.name.toLowerCase().replace(/\s+/g,'-')}` }, update: {}, create: { id: `supplier-${s.name.toLowerCase().replace(/\s+/g,'-')}`, ...s, businessId: business.id } })
  ));
  console.log('✅ 6 suppliers created');

  // Products
  const productData = [
    { name: 'Wireless Bluetooth Headphones', sku: 'ELEC-001', category: 'Electronics', quantity: 8, reorderLevel: 15, unitPrice: 79.99, supplierId: suppliers[0].id },
    { name: 'Smart LED Desk Lamp', sku: 'ELEC-002', category: 'Electronics', quantity: 45, reorderLevel: 10, unitPrice: 49.99, supplierId: suppliers[3].id },
    { name: 'USB-C Charging Hub 7-Port', sku: 'ELEC-003', category: 'Electronics', quantity: 32, reorderLevel: 20, unitPrice: 34.99, supplierId: suppliers[0].id },
    { name: 'Mechanical Gaming Keyboard', sku: 'ELEC-004', category: 'Electronics', quantity: 0, reorderLevel: 10, unitPrice: 129.99, supplierId: suppliers[3].id },
    { name: 'Premium Cotton T-Shirt (Unisex)', sku: 'APRL-001', category: 'Apparel', quantity: 120, reorderLevel: 30, unitPrice: 19.99, supplierId: suppliers[1].id },
    { name: 'Slim Fit Chino Pants', sku: 'APRL-002', category: 'Apparel', quantity: 75, reorderLevel: 25, unitPrice: 44.99, supplierId: suppliers[1].id },
    { name: 'Waterproof Hiking Jacket', sku: 'APRL-003', category: 'Apparel', quantity: 28, reorderLevel: 15, unitPrice: 89.99, supplierId: suppliers[1].id },
    { name: 'Steel Tool Set 25-Piece', sku: 'HDWR-001', category: 'Hardware', quantity: 5, reorderLevel: 10, unitPrice: 59.99, supplierId: suppliers[2].id },
    { name: 'Heavy Duty Storage Shelving', sku: 'HDWR-002', category: 'Hardware', quantity: 18, reorderLevel: 8, unitPrice: 149.99, supplierId: suppliers[4].id },
    { name: 'Cordless Power Drill', sku: 'HDWR-003', category: 'Hardware', quantity: 22, reorderLevel: 10, unitPrice: 94.99, supplierId: suppliers[4].id },
    { name: 'Office Chair Ergonomic Pro', sku: 'OFFC-001', category: 'Office Supplies', quantity: 14, reorderLevel: 5, unitPrice: 299.99, supplierId: suppliers[2].id },
    { name: 'A4 Printer Paper (500 sheets)', sku: 'OFFC-002', category: 'Office Supplies', quantity: 200, reorderLevel: 50, unitPrice: 8.99, supplierId: suppliers[5].id },
    { name: 'Whiteboard Markers Set', sku: 'OFFC-003', category: 'Office Supplies', quantity: 95, reorderLevel: 20, unitPrice: 12.99, supplierId: suppliers[5].id },
    { name: 'Portable Bluetooth Speaker', sku: 'ELEC-005', category: 'Electronics', quantity: 38, reorderLevel: 12, unitPrice: 59.99, supplierId: suppliers[0].id },
    { name: 'Running Sneakers (All Sizes)', sku: 'APRL-004', category: 'Apparel', quantity: 60, reorderLevel: 20, unitPrice: 74.99, supplierId: suppliers[1].id },
    { name: 'Stainless Steel Water Bottle', sku: 'MISC-001', category: 'Other', quantity: 85, reorderLevel: 25, unitPrice: 24.99, supplierId: suppliers[2].id },
    { name: 'Laptop Stand Adjustable', sku: 'OFFC-004', category: 'Office Supplies', quantity: 42, reorderLevel: 10, unitPrice: 39.99, supplierId: suppliers[5].id },
    { name: 'Noise Cancelling Earbuds', sku: 'ELEC-006', category: 'Electronics', quantity: 7, reorderLevel: 20, unitPrice: 149.99, supplierId: suppliers[0].id },
    { name: 'Cotton Canvas Backpack', sku: 'APRL-005', category: 'Apparel', quantity: 55, reorderLevel: 15, unitPrice: 49.99, supplierId: suppliers[1].id },
    { name: 'Smart Home Security Camera', sku: 'ELEC-007', category: 'Electronics', quantity: 25, reorderLevel: 10, unitPrice: 89.99, supplierId: suppliers[3].id },
  ];

  const products = await Promise.all(productData.map((p, i) => {
    const status = p.quantity === 0 ? 'OUT_OF_STOCK' : p.quantity <= p.reorderLevel ? 'LOW_STOCK' : 'IN_STOCK';
    return prisma.product.upsert({ where: { id: `product-${i}` }, update: {}, create: { id: `product-${i}`, ...p, status, businessId: business.id } });
  }));
  console.log('✅ 20 products created');

  // Employees
  const employeeData = [
    { name: 'Sarah Johnson', department: 'Sales', designation: 'Sales Manager', email: 'sarah@apex.com', phone: '+1-555-1001' },
    { name: 'Michael Torres', department: 'Warehouse', designation: 'Warehouse Lead', email: 'michael@apex.com', phone: '+1-555-1002' },
    { name: 'Emily Chen', department: 'Operations', designation: 'Operations Analyst', email: 'emily@apex.com', phone: '+1-555-1003' },
    { name: 'James Williams', department: 'Sales', designation: 'Sales Rep', email: 'james@apex.com', phone: '+1-555-1004' },
    { name: 'Priya Sharma', department: 'Finance', designation: 'Finance Officer', email: 'priya@apex.com', phone: '+1-555-1005' },
    { name: 'Robert Kim', department: 'Warehouse', designation: 'Stock Controller', email: 'robert@apex.com', phone: '+1-555-1006' },
    { name: 'Lisa Anderson', department: 'HR', designation: 'HR Manager', email: 'lisa@apex.com', phone: '+1-555-1007' },
    { name: 'David Park', department: 'IT', designation: 'IT Support', email: 'david@apex.com', phone: '+1-555-1008' },
    { name: 'Maria Garcia', department: 'Sales', designation: 'Sales Rep', email: 'maria@apex.com', phone: '+1-555-1009' },
    { name: 'Chris Brown', department: 'Operations', designation: 'Logistics Coordinator', email: 'chris@apex.com', phone: '+1-555-1010' },
  ];

  const employees = await Promise.all(employeeData.map((e, i) =>
    prisma.employee.upsert({ where: { id: `emp-${i}` }, update: {}, create: { id: `emp-${i}`, employeeId: `EMP${String(i+1).padStart(3,'0')}`, ...e, businessId: business.id } })
  ));
  console.log('✅ 10 employees created');

  // Attendance records (last 5 days)
  const today = new Date();
  for (let d = 4; d >= 0; d--) {
    const date = format(subDays(today, d), 'yyyy-MM-dd');
    for (let ei = 0; ei < employees.length; ei++) {
      const existing = await prisma.attendance.findFirst({ where: { employeeId: employees[ei].id, date } });
      if (!existing) {
        const absent = ei === 3 && d === 1; // James was absent yesterday
        const late = ei === 8 && d === 0;   // Maria is late today
        const checkInTime = new Date(date + 'T' + (late ? '10' : '08') + ':30:00');
        const checkOutTime = (d > 0 && !absent) ? new Date(date + 'T17:30:00') : null;
        await prisma.attendance.create({
          data: { employeeId: employees[ei].id, date, checkIn: absent ? null : checkInTime, checkOut: checkOutTime, status: absent ? 'ABSENT' : late ? 'LATE' : 'PRESENT', businessId: business.id }
        });
      }
    }
  }
  console.log('✅ Attendance records created');

  // Customers
  const customerData = [
    { name: 'TechCorp Solutions', email: 'procurement@techcorp.com', phone: '+1-555-2001', company: 'TechCorp Solutions', category: 'CORPORATE', leadStatus: 'CONVERTED', assignedEmployeeName: 'Sarah Johnson', lastInteraction: subDays(today, 2), nextFollowUp: subDays(today, 1) },
    { name: 'Brooklyn Boutique', email: 'owner@brooklynboutique.com', phone: '+1-555-2002', company: 'Brooklyn Boutique', category: 'RETAIL', leadStatus: 'INTERESTED', assignedEmployeeName: 'James Williams', lastInteraction: subDays(today, 5), nextFollowUp: subDays(today, 2) },
    { name: 'Metro Wholesale Inc.', email: 'orders@metrowholesale.com', phone: '+1-555-2003', company: 'Metro Wholesale', category: 'WHOLESALE', leadStatus: 'CONVERTED', assignedEmployeeName: 'Maria Garcia', lastInteraction: subDays(today, 1) },
    { name: 'John Reynolds', email: 'john.r@email.com', phone: '+1-555-2004', category: 'VIP', leadStatus: 'CONVERTED', assignedEmployeeName: 'Sarah Johnson', lastInteraction: today },
    { name: 'Sunrise Retail Group', email: 'buyer@sunriseretail.com', phone: '+1-555-2005', company: 'Sunrise Retail', category: 'RETAIL', leadStatus: 'CONTACTED', assignedEmployeeName: 'James Williams', nextFollowUp: subDays(today, 3) },
    { name: 'Digital Edge LLC', email: 'cto@digitaledge.com', phone: '+1-555-2006', company: 'Digital Edge', category: 'CORPORATE', leadStatus: 'INTERESTED', assignedEmployeeName: 'Maria Garcia', nextFollowUp: new Date(today.getTime() + 2 * 24*60*60*1000) },
    { name: 'City Hardware Store', email: 'owner@cityhardware.com', phone: '+1-555-2007', company: 'City Hardware', category: 'RETAIL', leadStatus: 'NEW_LEAD', assignedEmployeeName: 'James Williams' },
    { name: 'Amanda Foster', email: 'amanda.f@gmail.com', phone: '+1-555-2008', category: 'RETAIL', leadStatus: 'NEW_LEAD' },
    { name: 'Pacific Distributors', email: 'sales@pacificdist.com', phone: '+1-555-2009', company: 'Pacific Distributors', category: 'WHOLESALE', leadStatus: 'CONTACTED', nextFollowUp: new Date(today.getTime() + 1 * 24*60*60*1000) },
    { name: 'NextGen Gadgets', email: 'procurement@nextgengadgets.com', phone: '+1-555-2010', company: 'NextGen Gadgets', category: 'CORPORATE', leadStatus: 'INTERESTED', lastInteraction: subDays(today, 3), nextFollowUp: subDays(today, 1) },
    { name: 'The Office Hub', email: 'orders@officehub.com', phone: '+1-555-2011', company: 'The Office Hub', category: 'RETAIL', leadStatus: 'CONVERTED' },
    { name: 'Valley Electronics', email: 'buyer@valleyelectronics.com', phone: '+1-555-2012', company: 'Valley Electronics', category: 'WHOLESALE', leadStatus: 'CONTACTED', nextFollowUp: subDays(today, 4) },
  ];

  await Promise.all(customerData.map((c, i) =>
    prisma.customer.upsert({ where: { id: `customer-${i}` }, update: {}, create: { id: `customer-${i}`, ...c, businessId: business.id } })
  ));
  console.log('✅ 12 customers created');

  // Purchase Orders
  const orderData = [
    { supplierId: suppliers[0].id, status: 'DELIVERED', expectedDelivery: subDays(today, 5), actualDelivery: subDays(today, 4), items: [{ productName: 'Wireless Headphones', quantity: 50, unitPrice: 45 }, { productName: 'Bluetooth Earbuds', quantity: 30, unitPrice: 80 }] },
    { supplierId: suppliers[1].id, status: 'IN_TRANSIT', expectedDelivery: new Date(today.getTime() + 2*24*60*60*1000), items: [{ productName: 'Cotton T-Shirts', quantity: 200, unitPrice: 8 }, { productName: 'Chino Pants', quantity: 100, unitPrice: 20 }] },
    { supplierId: suppliers[2].id, status: 'DELAYED', expectedDelivery: subDays(today, 3), items: [{ productName: 'Steel Tool Sets', quantity: 40, unitPrice: 32 }, { productName: 'Storage Shelving', quantity: 15, unitPrice: 85 }] },
    { supplierId: suppliers[3].id, status: 'PROCESSING', expectedDelivery: new Date(today.getTime() + 5*24*60*60*1000), items: [{ productName: 'Smart Cameras', quantity: 25, unitPrice: 55 }, { productName: 'Desk Lamps', quantity: 60, unitPrice: 25 }] },
    { supplierId: suppliers[4].id, status: 'PLACED', expectedDelivery: new Date(today.getTime() + 7*24*60*60*1000), items: [{ productName: 'Power Drills', quantity: 20, unitPrice: 55 }] },
    { supplierId: suppliers[0].id, status: 'DISPATCHED', expectedDelivery: new Date(today.getTime() + 1*24*60*60*1000), items: [{ productName: 'USB Hubs', quantity: 80, unitPrice: 18 }] },
    { supplierId: suppliers[5].id, status: 'DELIVERED', expectedDelivery: subDays(today, 10), actualDelivery: subDays(today, 9), items: [{ productName: 'Printer Paper', quantity: 500, unitPrice: 4 }, { productName: 'Whiteboard Markers', quantity: 100, unitPrice: 6 }] },
    { supplierId: suppliers[1].id, status: 'DELIVERED', expectedDelivery: subDays(today, 8), actualDelivery: subDays(today, 7), items: [{ productName: 'Running Sneakers', quantity: 80, unitPrice: 40 }] },
    { supplierId: suppliers[2].id, status: 'PLACED', expectedDelivery: new Date(today.getTime() + 10*24*60*60*1000), items: [{ productName: 'Office Chairs', quantity: 10, unitPrice: 180 }] },
    { supplierId: suppliers[3].id, status: 'DELAYED', expectedDelivery: subDays(today, 2), items: [{ productName: 'Gaming Keyboards', quantity: 30, unitPrice: 70 }] },
    { supplierId: suppliers[4].id, status: 'IN_TRANSIT', expectedDelivery: new Date(today.getTime() + 3*24*60*60*1000), items: [{ productName: 'Steel Tool Sets', quantity: 25, unitPrice: 32 }] },
    { supplierId: suppliers[5].id, status: 'PROCESSING', expectedDelivery: new Date(today.getTime() + 6*24*60*60*1000), items: [{ productName: 'Laptop Stands', quantity: 50, unitPrice: 22 }, { productName: 'Water Bottles', quantity: 100, unitPrice: 12 }] },
    { supplierId: suppliers[0].id, status: 'DELIVERED', expectedDelivery: subDays(today, 15), actualDelivery: subDays(today, 14), items: [{ productName: 'Portable Speakers', quantity: 45, unitPrice: 35 }] },
    { supplierId: suppliers[1].id, status: 'PLACED', expectedDelivery: new Date(today.getTime() + 8*24*60*60*1000), items: [{ productName: 'Canvas Backpacks', quantity: 60, unitPrice: 28 }, { productName: 'Hiking Jackets', quantity: 30, unitPrice: 50 }] },
    { supplierId: suppliers[2].id, status: 'DISPATCHED', expectedDelivery: new Date(today.getTime() + 2*24*60*60*1000), items: [{ productName: 'Cordless Drills', quantity: 15, unitPrice: 55 }] },
  ];

  for (let i = 0; i < orderData.length; i++) {
    const od = orderData[i];
    const totalAmount = od.items.reduce((s, item) => s + item.quantity * item.unitPrice, 0);
    await prisma.purchaseOrder.upsert({
      where: { id: `order-${i}` },
      update: {},
      create: {
        id: `order-${i}`, orderId: `PO-${String(i+1).padStart(3,'0')}`, supplierId: od.supplierId,
        status: od.status, expectedDelivery: od.expectedDelivery,
        actualDelivery: (od as any).actualDelivery || null,
        totalAmount, businessId: business.id,
        orderDate: subDays(today, 20 - i),
        items: { create: od.items },
      },
    });
  }
  console.log('✅ 15 purchase orders created');

  // Inventory transactions (last 7 days)
  const txTypes = ['STOCK_IN', 'STOCK_OUT'];
  for (let d = 6; d >= 0; d--) {
    const date = subDays(today, d);
    const count = 2 + Math.floor(Math.random() * 4);
    for (let t = 0; t < count; t++) {
      const prod = products[Math.floor(Math.random() * products.length)];
      const type = txTypes[Math.floor(Math.random() * 2)];
      const qty = Math.floor(Math.random() * 20) + 1;
      await prisma.inventoryTransaction.create({
        data: { productId: prod.id, type, quantity: qty, previousQuantity: prod.quantity, newQuantity: prod.quantity + (type === 'STOCK_IN' ? qty : -qty), userId: admin.id, userName: admin.name, businessId: business.id, createdAt: new Date(date.getTime() + t * 2 * 60 * 60 * 1000) }
      });
    }
  }
  console.log('✅ Inventory transactions created');

  // Notifications
  const notifData = [
    { type: 'STOCK_LOW', priority: 'WARNING', title: 'Low Stock: Wireless Bluetooth Headphones', description: 'Only 8 units remaining (reorder level: 15)', relatedId: 'product-0' },
    { type: 'STOCK_LOW', priority: 'CRITICAL', title: 'Out of Stock: Mechanical Gaming Keyboard', description: 'Product is completely out of stock', relatedId: 'product-3' },
    { type: 'STOCK_LOW', priority: 'WARNING', title: 'Low Stock: Steel Tool Set 25-Piece', description: 'Only 5 units remaining (reorder level: 10)', relatedId: 'product-7' },
    { type: 'ORDER_DELAYED', priority: 'WARNING', title: 'Order Delayed: PO-003', description: 'HomeGoods Wholesale order is 3 days past expected delivery', relatedId: 'order-2' },
    { type: 'ORDER_DELAYED', priority: 'WARNING', title: 'Order Delayed: PO-010', description: 'ElectroMax Supply order is 2 days past expected delivery', relatedId: 'order-9' },
    { type: 'CUSTOMER_FOLLOWUP_OVERDUE', priority: 'INFO', title: 'Follow-up Overdue: TechCorp Solutions', description: 'Follow-up was scheduled for yesterday', relatedId: 'customer-0' },
    { type: 'CUSTOMER_FOLLOWUP_OVERDUE', priority: 'INFO', title: 'Follow-up Overdue: Brooklyn Boutique', description: 'Follow-up was scheduled 2 days ago', relatedId: 'customer-1' },
    { type: 'ATTENDANCE_EXCEPTION', priority: 'INFO', title: 'Attendance Exception: James Williams', description: 'James Williams was marked absent yesterday', relatedId: 'emp-3' },
    { type: 'STOCK_LOW', priority: 'WARNING', title: 'Low Stock: Noise Cancelling Earbuds', description: 'Only 7 units remaining (reorder level: 20)', relatedId: 'product-17' },
    { type: 'SYSTEM', priority: 'INFO', title: 'Demo Workspace Ready', description: 'Your IndustryFlow demo workspace is loaded with sample data. All records are marked as DEMO DATA.', isRead: true },
  ];

  for (let i = 0; i < notifData.length; i++) {
    await prisma.notification.upsert({
      where: { id: `notif-${i}` },
      update: {},
      create: { id: `notif-${i}`, ...notifData[i], isRead: notifData[i].isRead || false, isResolved: false, businessId: business.id, createdAt: subDays(today, Math.floor(i/3)) },
    });
  }
  console.log('✅ Notifications created');

  // Activity logs
  const activityData = [
    { action: 'STOCK_OUT', entity: 'Product', entityId: 'product-0', previousValue: '20', newValue: '8', description: 'Stock out 12 units from Wireless Bluetooth Headphones' },
    { action: 'CREATE', entity: 'Customer', entityId: 'customer-7', description: 'Added customer Amanda Foster' },
    { action: 'UPDATE', entity: 'Order', entityId: 'order-1', newValue: 'IN_TRANSIT', description: 'Order PO-002 status updated to IN_TRANSIT' },
    { action: 'CHECK_IN', entity: 'Attendance', entityId: 'emp-0', description: 'Sarah Johnson checked in' },
    { action: 'STOCK_IN', entity: 'Product', entityId: 'product-4', previousValue: '100', newValue: '120', description: 'Stock in 20 units for Premium Cotton T-Shirt' },
    { action: 'UPDATE', entity: 'Customer', entityId: 'customer-5', newValue: 'INTERESTED', description: 'Updated lead status to INTERESTED for Digital Edge LLC' },
    { action: 'CREATE', entity: 'Order', entityId: 'order-14', description: 'Created order PO-015' },
    { action: 'STOCK_OUT', entity: 'Product', entityId: 'product-17', previousValue: '15', newValue: '7', description: 'Stock out 8 units from Noise Cancelling Earbuds' },
  ];

  for (let i = 0; i < activityData.length; i++) {
    await prisma.activityLog.upsert({
      where: { id: `log-${i}` },
      update: {},
      create: { id: `log-${i}`, userId: admin.id, userName: admin.name, ...activityData[i], businessId: business.id, createdAt: new Date(today.getTime() - i * 25 * 60 * 1000) },
    });
  }
  console.log('✅ Activity logs created\n');

  console.log('═══════════════════════════════════════════════════');
  console.log('🎉 IndustryFlow demo data seeded successfully!');
  console.log('═══════════════════════════════════════════════════');
  console.log('\n🔑 DEMO LOGIN CREDENTIALS:');
  console.log('   Email:    demo@industryflow.com');
  console.log('   Password: Demo@12345');
  console.log('\n👔 MANAGER LOGIN:');
  console.log('   Email:    manager@industryflow.com');
  console.log('   Password: Manager@123');
  console.log('═══════════════════════════════════════════════════\n');
}

main()
  .catch(e => { console.error('Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
