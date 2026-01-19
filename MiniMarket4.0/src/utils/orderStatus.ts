/**
 * Funciones utilitarias para manejar estados de compra/venta
 */

export type OrderStatus = 'pending' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';

export const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case 'pending':
      return '#ff9800'; // Naranja - Pendiente
    case 'shipped':
      return '#2196F3'; // Azul - Enviado
    case 'delivered':
      return '#28a745'; // Verde - Entregado
    case 'cancelled':
      return '#dc3545'; // Rojo - Cancelado
    case 'refunded':
      return '#6c757d'; // Gris - Reembolsado
    default:
      return '#007AFF';
  }
};

export const getStatusIcon = (status: OrderStatus): string => {
  switch (status) {
    case 'pending':
      return 'clock-outline'; // Reloj - En espera
    case 'shipped':
      return 'truck-delivery-outline'; // Camión - Enviado
    case 'delivered':
      return 'check-circle'; // Checkmark - Entregado
    case 'cancelled':
      return 'close-circle'; // X - Cancelado
    case 'refunded':
      return 'undo'; // Deshacer - Reembolsado
    default:
      return 'information-outline';
  }
};

export const getStatusLabel = (status: OrderStatus, role: 'buyer' | 'seller'): string => {
  switch (status) {
    case 'pending':
      return role === 'buyer' ? 'Pendiente de envío' : 'Pendiente de envío';
    case 'shipped':
      return role === 'buyer' ? 'Enviado' : 'Enviado';
    case 'delivered':
      return role === 'buyer' ? 'Entregado' : 'Entregado';
    case 'cancelled':
      return 'Cancelado';
    case 'refunded':
      return 'Reembolsado';
    default:
      return 'Desconocido';
  }
};

export const getStatusDescription = (status: OrderStatus, role: 'buyer' | 'seller'): string => {
  switch (status) {
    case 'pending':
      return role === 'buyer' 
        ? 'El vendedor está preparando tu pedido para envío' 
        : 'Tu pedido está listo para ser enviado';
    case 'shipped':
      return role === 'buyer'
        ? 'Tu pedido está en camino'
        : 'El cliente puede confirmar la entrega';
    case 'delivered':
      return role === 'buyer'
        ? 'Tu pedido ha llegado correctamente'
        : 'El cliente confirmó la entrega';
    case 'cancelled':
      return 'El pedido ha sido cancelado';
    case 'refunded':
      return 'Se ha procesado un reembolso';
    default:
      return 'Estado desconocido';
  }
};

export const canBuyerConfirmDelivery = (status: OrderStatus): boolean => {
  return status === 'shipped';
};

export const canSellerConfirmShipment = (status: OrderStatus): boolean => {
  return status === 'pending';
};
