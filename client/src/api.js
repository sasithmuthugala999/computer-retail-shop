export const API_BASE = "http://localhost:5000/api";

async function safeJson(res) {
  const data = await res.json().catch(() => ({}));
  return data;
}


export async function fetchProducts() {
  const res = await fetch(`${API_BASE}/products`);
  const data = await safeJson(res);

  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.products)) return data.products;

  return [];
}


export async function registerUser(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return safeJson(res);
}

export async function loginUser(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return safeJson(res);
}


export async function createOrder(payload) {
  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return safeJson(res);
}


export async function adminUpdateProduct(id, data, token) {
  const res = await fetch(`${API_BASE}/admin/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  return safeJson(res);
}

export async function adminUploadProductImage(id, file, token) {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${API_BASE}/admin/products/${id}/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  });

  return safeJson(res);
}

export async function adminCreateProduct(data, token) {
  const res = await fetch(`${API_BASE}/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });

  return safeJson(res);
}

export async function adminDeleteProduct(id, token) {
  const res = await fetch(`${API_BASE}/admin/products/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return safeJson(res);
}


export async function saveBuild(payload, token) {
  const res = await fetch(`${API_BASE}/builds`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  return safeJson(res);
}

export async function fetchBuilds(token) {
  const res = await fetch(`${API_BASE}/builds`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return safeJson(res);
}

export async function deleteBuild(id, token) {
  const res = await fetch(`${API_BASE}/builds/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return safeJson(res);
}

export async function adminFetchAnalytics(token){

  const res = await fetch("http://localhost:5000/api/admin/analytics",{
    headers:{
      Authorization:`Bearer ${token}`
    }
  });

  return res.json();

}

export async function adminFetchOrders(token) {
  const res = await fetch(`${API_BASE}/admin/orders`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return safeJson(res);
}