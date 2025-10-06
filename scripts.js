// Simple client-side cart using localStorage
const PRODUCTS = [
  {id: 'p1', title: 'Blue T-Shirt', price: 19.99, img: 'https://picsum.photos/seed/p1/300/200'},
  {id: 'p2', title: 'Red Sneakers', price: 49.99, img: 'https://picsum.photos/seed/p2/300/200'},
  {id: 'p3', title: 'Leather Wallet', price: 29.99, img: 'https://picsum.photos/seed/p3/300/200'},
  {id: 'p4', title: 'Sunglasses', price: 14.99, img: 'https://picsum.photos/seed/p4/300/200'},
  {id: 'p5', title: 'Backpack', price: 59.99, img: 'https://picsum.photos/seed/p5/300/200'},
]

function readCart(){
  try{
    return JSON.parse(localStorage.getItem('cart') || '[]')
  }catch(e){
    return []
  }
}
function writeCart(cart){
  localStorage.setItem('cart', JSON.stringify(cart))
  renderCartCount()
}
function addToCart(productId){
  const cart = readCart()
  const item = cart.find(i => i.id === productId)
  if(item) item.qty++
  else cart.push({id:productId, qty:1})
  writeCart(cart)
  showToast('Added to cart')
  // bump animation on cart count
  const indicator = document.getElementById('cart-indicator')
  if(indicator){
    indicator.classList.remove('cart-bump')
    // force reflow
    void indicator.offsetWidth
    indicator.classList.add('cart-bump')
  }
}
function removeFromCart(productId){
  let cart = readCart()
  cart = cart.filter(i=>i.id!==productId)
  writeCart(cart)
}
function clearCart(){
  writeCart([])
}
function cartTotal(){
  const cart = readCart()
  return cart.reduce((sum, it)=>{
    const p = PRODUCTS.find(x=>x.id===it.id)
    return sum + (p ? p.price * it.qty : 0)
  }, 0)
}

function renderProductsGrid(){
  const el = document.getElementById('products-grid') || document.getElementById('featured-products')
  if(!el) return
  el.innerHTML = ''
  PRODUCTS.forEach(p=>{
    const div = document.createElement('div')
    div.className = 'card'
    div.innerHTML = `
      <img src="${p.img}" alt="${p.title}" />
      <div class="body">
        <h4>${p.title}</h4>
        <p>$${p.price.toFixed(2)}</p>
        <div class="actions">
          <button class="btn" data-id="${p.id}">Add to Cart</button>
          <a class="btn ghost" href="#">View</a>
        </div>
      </div>
    `
    el.appendChild(div)
  })
  el.querySelectorAll('button[data-id]').forEach(btn=>{
    btn.addEventListener('click', ()=> addToCart(btn.dataset.id))
  })
}

/* Tiny toast for feedback */
function showToast(message){
  let container = document.getElementById('toast-container')
  if(!container){
    container = document.createElement('div')
    container.id = 'toast-container'
    container.style.position = 'fixed'
    container.style.right = '18px'
    container.style.bottom = '18px'
    container.style.zIndex = '9999'
    document.body.appendChild(container)
  }
  const t = document.createElement('div')
  t.textContent = message
  t.style.background = 'rgba(15,23,42,0.95)'
  t.style.color = '#fff'
  t.style.padding = '10px 14px'
  t.style.borderRadius = '10px'
  t.style.marginTop = '8px'
  t.style.boxShadow = '0 6px 18px rgba(3,6,15,0.2)'
  container.appendChild(t)
  setTimeout(()=>{
    t.style.transition = 'opacity .35s, transform .35s'
    t.style.opacity = '0'
    t.style.transform = 'translateY(6px)'
    setTimeout(()=> t.remove(),400)
  },1200)
}

function renderCartCount(){
  const el = document.getElementById('cart-count')
  if(!el) return
  const cart = readCart()
  const total = cart.reduce((s,i)=>s+i.qty,0)
  el.textContent = total
}

function renderCheckout(){
  const container = document.getElementById('cart-contents')
  if(!container) return
  const cart = readCart()
  if(cart.length===0){
    container.innerHTML = '<div class="empty-note"><p>Your cart is empty.</p><p><a class="btn primary" href="products.html">Shop products</a></p></div>'
    return
  }

  // left: items, right: summary
  const itemsWrap = document.createElement('div')
  itemsWrap.className = 'cart-items'

  cart.forEach(item=>{
    const p = PRODUCTS.find(x=>x.id===item.id)
    const row = document.createElement('div')
    row.className = 'cart-item'
    row.innerHTML = `
      <img src="${p.img}" alt="${p.title}" />
      <div class="info">
        <div style="display:flex; justify-content:space-between; align-items:center">
          <strong><h4>${p.title}</h4></strong>
          <div>$${(p.price * item.qty).toFixed(2)}</div>
        </div>
        <div style="color:var(--muted); margin-top:6px">$${p.price.toFixed(2)} each</div>
        <div class="qty-controls">
          <button class="btn" data-decrease="${p.id}">−</button>
          <div style="min-width:28px; text-align:center">${item.qty}</div>
          <button class="btn" data-increase="${p.id}">+</button>
          <button class="btn ghost" data-remove="${p.id}">Remove</button>
        </div>
      </div>
    `
    itemsWrap.appendChild(row)
  })

  // make images and titles clickable to open product modal
  container.querySelectorAll('.cart-item img').forEach(img=>{
    img.addEventListener('click', ()=>{
      const src = img.src
      const id = Array.from(img.parentElement.parentElement.querySelectorAll('button[data-remove]'))[0]?.dataset.remove
      openProductModal(id)
    })
  })
  container.querySelectorAll('.cart-item .info h4').forEach(h=>{
    h.addEventListener('click', ()=>{
      const id = h.closest('.cart-item').querySelector('button[data-remove]').dataset.remove
      openProductModal(id)
    })
  })

  const summary = document.createElement('div')
  summary.className = 'summary'
  summary.innerHTML = `
    <div class="line"><div>Items</div><div>${readCart().reduce((s,i)=>s+i.qty,0)}</div></div>
    <div class="line"><div>Subtotal</div><div>$${cartTotal().toFixed(2)}</div></div>
    <div class="line"><div>Shipping</div><div>$0.00</div></div>
    <div class="line total"><div>Total</div><div>$${cartTotal().toFixed(2)}</div></div>
    <div style="margin-top:12px"><button id="place-order" class="btn primary">Place Order</button></div>
  `

  container.innerHTML = ''
  container.appendChild(itemsWrap)
  container.appendChild(summary)

  // wire controls
  container.querySelectorAll('button[data-remove]').forEach(b=>{
    b.addEventListener('click', ()=>{
      removeFromCart(b.dataset.remove)
      renderCheckout()
    })
  })
  container.querySelectorAll('button[data-increase]').forEach(b=>{
    b.addEventListener('click', ()=>{
      const id = b.dataset.increase
      const cart = readCart()
      const it = cart.find(x=>x.id===id)
      if(it){ it.qty++ }
      writeCart(cart)
      renderCheckout()
    })
  })
  container.querySelectorAll('button[data-decrease]').forEach(b=>{
    b.addEventListener('click', ()=>{
      const id = b.dataset.decrease
      const cart = readCart()
      const it = cart.find(x=>x.id===id)
      if(it){
        it.qty = Math.max(1, it.qty-1)
        writeCart(cart)
      }
      renderCheckout()
    })
  })

  document.getElementById('place-order').addEventListener('click', ()=>{
    showToast('Order placed — thank you!')
    clearCart()
    setTimeout(()=> renderCheckout(), 500)
  })
}

function openProductModal(productId){
  const p = PRODUCTS.find(x=>x.id===productId)
  if(!p) return
  const modal = document.getElementById('product-modal')
  const body = document.getElementById('modal-body')
  body.innerHTML = `
    <div style="display:flex; gap:16px; align-items:flex-start">
      <img src="${p.img}" alt="${p.title}" style="width:220px; height:160px; object-fit:cover; border-radius:8px" />
      <div>
        <h3>${p.title}</h3>
        <p style="color:var(--muted)">$${p.price.toFixed(2)}</p>
        <p style="margin-top:8px">A short product description for demo purposes.</p>
        <div style="margin-top:12px"><button class="btn primary" id="modal-add">Add to Cart</button></div>
      </div>
    </div>
  `
  modal.setAttribute('aria-hidden','false')
  document.getElementById('modal-add').addEventListener('click', ()=>{
    addToCart(p.id)
    closeProductModal()
  })
  // attach close handlers
  modal.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click', closeProductModal))
}

function closeProductModal(){
  const modal = document.getElementById('product-modal')
  if(modal) modal.setAttribute('aria-hidden','true')
}

// Simple faux auth handlers for the demo pages
function wireAuthForms(){
  const signin = document.getElementById('signin-form')
  if(signin){
    document.getElementById('signin-btn').addEventListener('click', ()=>{
      alert('Signed in (demo)')
      window.location.href = 'products.html'
    })
  }
  const signup = document.getElementById('signup-form')
  if(signup){
    document.getElementById('signup-btn').addEventListener('click', ()=>{
      alert('Account created (demo)')
      window.location.href = 'signin.html'
    })
  }
}

// Init on DOM ready
document.addEventListener('DOMContentLoaded', ()=>{
  renderProductsGrid()
  renderCartCount()
  renderCheckout()
  wireAuthForms()
  // ensure cart-indicator is keyboard accessible and navigates to cart
  const cartInd = document.getElementById('cart-indicator')
  if(cartInd){
    // if it's an anchor, nothing extra needed; if not, make it act like one
    if(cartInd.tagName.toLowerCase() !== 'a'){
      cartInd.setAttribute('role','button')
      cartInd.tabIndex = 0
      cartInd.addEventListener('click', ()=> window.location.href = 'cart.html')
      cartInd.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') window.location.href = 'cart.html' })
    } else {
      cartInd.setAttribute('aria-label','Open cart')
    }
  }
})

// Payment form handling on checkout page
document.addEventListener('DOMContentLoaded', ()=>{
  const payForm = document.getElementById('payment-form')
  if(!payForm) return
  const errorEl = document.getElementById('payment-error')
  const sender = document.getElementById('sender-number')
  const tx = document.getElementById('tx-id')
  const confirm = document.getElementById('confirm-payment')
  confirm.addEventListener('click', ()=>{
    errorEl.style.display = 'none'
    const pm = (document.querySelector('input[name=pm]:checked')||{}).value
    const senderVal = sender.value.trim()
    const txVal = tx.value.trim()
    // simple BD mobile number validation (01 followed by 9 digits)
    const mobileRe = /^01[0-9]{9}$/
    if(!mobileRe.test(senderVal)){
      errorEl.textContent = 'অনুগ্রহ করে সঠিক মোবাইল নাম্বার দিন (01XXXXXXXXX)'
      errorEl.style.display = 'block'
      return
    }
    if(txVal.length < 4){
      errorEl.textContent = 'অনুগ্রহ করে সঠিক Transaction ID দিন'
      errorEl.style.display = 'block'
      return
    }
    // success (demo) — in real app you'd verify server-side
    showToast(`Payment received via ${pm.toUpperCase()}. Tx: ${txVal}`)
    clearCart()
    setTimeout(()=>{
      window.location.href = 'index.html'
    },1200)
  })
})
