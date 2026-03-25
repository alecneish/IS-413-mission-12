import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartPage() {
  const { cart, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Get the return page from state, default to home
  const returnTo = (location.state as { returnTo?: string })?.returnTo || '/';

  return (
    <div className="container mt-4">
      <h1 className="text-center mb-4">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="alert alert-info text-center">
          Your cart is empty.
        </div>
      ) : (
        <>
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Title</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item.book.bookID}>
                  <td>{item.book.title}</td>
                  <td>${item.book.price.toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>${(item.book.price * item.quantity).toFixed(2)}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => removeFromCart(item.book.bookID)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Total */}
          <div className="text-end">
            <h4>
              Total: <span className="text-success">${cartTotal.toFixed(2)}</span>
            </h4>
          </div>
        </>
      )}

      {/* Continue Shopping button returns to where user left off */}
      <div className="text-center mt-3">
        <button
          className="btn btn-primary"
          onClick={() => navigate(returnTo)}
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

export default CartPage;
