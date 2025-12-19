// Complete this component
function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext)

  if (loading) return <p>Loading...</p>
  if (!user) return <Navigate to="/signin" />

  return children
}
// Usage in App.jsx:
// <Route path='/products' element={<ProtectedRoute><Products/></ProtectedRoute>} />

function AddProduct() {
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [img, setImg] = useState("")
  const [msg, setMsg] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!title || !price || !img || price <= 0) {
      setMsg("Invalid input")
      return
    }

    setLoading(true)
    let res = await fetch("http://localhost:3000/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, price, img })
    })

    setLoading(false)
    setMsg("Product added")
    setTitle(""); setPrice(""); setImg("")
  }

  return (
    <>
      <input value={title} onChange={e=>setTitle(e.target.value)} />
      <input value={price} onChange={e=>setPrice(e.target.value)} />
      <input value={img} onChange={e=>setImg(e.target.value)} />
      <button onClick={handleSubmit}>{loading ? "Saving..." : "Add"}</button>
      <p>{msg}</p>
    </>
  )
}

{user ? (
  <>
    <span>{user.username}</span>
    <button onClick={logout}>Logout</button>
  </>
) : (
  <>
    <Link to="/signin">Sign In</Link>
    <Link to="/signup">Sign Up</Link>
  </>
)}

const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    navigate("/")
}
