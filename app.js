const SESSION_KEY="oms_session"

let orders=[]
let currentPage=1
let pageSize=10

let statusChart
let revenueChart

function checkAuth(){
const session=JSON.parse(localStorage.getItem(SESSION_KEY))
if(!session || !session.loggedIn){
window.location.href="index.html"
}
}

function loadUser(){
const session=JSON.parse(localStorage.getItem(SESSION_KEY))
if(session){
document.getElementById("userName").innerText=session.name
}
}

function loadOrders(){
orders=JSON.parse(localStorage.getItem("oms_orders")) || []
}

function saveOrders(){
localStorage.setItem("oms_orders",JSON.stringify(orders))
}

function addOrder(order){
orders.push(order)
saveOrders()
renderOrders()
updateAnalytics()
Toast.success("Order Added","Order created successfully")
}

function updateOrder(id,data){

orders=orders.map(o=>{
if(o.id===id){
return {...o,...data}
}
return o
})

saveOrders()
renderOrders()
updateAnalytics()

Toast.success("Order Updated","Order updated successfully")
}

function deleteOrder(id){

if(!confirm("Are you sure you want to delete this order?")){
return
}

orders=orders.filter(o=>o.id!==id)

saveOrders()
renderOrders()
updateAnalytics()

Toast.success("Order Deleted","Order removed successfully")

}

function renderOrders(){

const tbody=document.getElementById("ordersTableBody")
const empty=document.getElementById("emptyState")
const table=document.getElementById("ordersTable")

tbody.innerHTML=""

if(orders.length===0){
table.style.display="none"
empty.style.display="block"
return
}else{
table.style.display="table"
empty.style.display="none"
}

let start=(currentPage-1)*pageSize
let end=start+pageSize

let pageOrders=orders.slice(start,end)

pageOrders.forEach(order=>{

const tr=document.createElement("tr")

tr.innerHTML=`
<td>${order.id}</td>
<td>${order.customerName}</td>
<td>₹${order.amount}</td>
<td>
<span class="status-badge status-${order.status.toLowerCase()}">
${order.status}
</span>
</td>
<td>${new Date(order.createdDate).toLocaleDateString()}</td>
<td>
<button class="btn-icon" onclick="editOrder('${order.id}')">✏️</button>
<button class="btn-icon delete" onclick="deleteOrder('${order.id}')">🗑</button>
</td>
`

tbody.appendChild(tr)

})

document.getElementById("totalOrders").innerText=orders.length

renderPagination()

}

function renderPagination(){

let totalPages=Math.ceil(orders.length/pageSize)

document.getElementById("currentPage").innerText=currentPage
document.getElementById("totalPages").innerText=totalPages

document.getElementById("prevPageBtn").disabled=currentPage===1
document.getElementById("nextPageBtn").disabled=currentPage===totalPages

}

function editOrder(id){

let order=orders.find(o=>o.id===id)

if(!order){
Toast.error("Error","Order not found")
return
}

document.getElementById("orderId").value=order.id
document.getElementById("customerName").value=order.customerName
document.getElementById("amount").value=order.amount
document.getElementById("status").value=order.status

document.getElementById("formTitle").innerText="Edit Order"

window.scrollTo(0,0)

}

function handleSubmit(e){

e.preventDefault()

const id=document.getElementById("orderId").value
const customerName=document.getElementById("customerName").value.trim()
const amount=document.getElementById("amount").value
const status=document.getElementById("status").value

// validation

if(customerName.length<2){
Toast.error("Validation Error","Customer name must be at least 2 characters")
return
}

if(!amount || isNaN(amount) || Number(amount)<=0){
Toast.error("Validation Error","Enter valid order amount")
return
}

if(!status){
Toast.error("Validation Error","Please select order status")
return
}

if(id){

updateOrder(id,{customerName,amount:Number(amount),status})

}else{

addOrder({
id:"ORD-"+Date.now(),
customerName:customerName.replace(/[<>]/g,""),
amount:Number(amount),
status,
createdDate:new Date().toISOString()
})

}

document.getElementById("orderForm").reset()

document.getElementById("orderId").value=""

document.getElementById("formTitle").innerText="Add New Order"

}

function updateAnalytics(){

let total=orders.length

let revenue=0
let completed=0
let pending=0
let cancelled=0

orders.forEach(o=>{

revenue+=Number(o.amount)

if(o.status==="Completed") completed++
if(o.status==="Pending") pending++
if(o.status==="Cancelled") cancelled++

})

document.getElementById("statTotalOrders").innerText=total
document.getElementById("statRevenue").innerText="₹"+revenue
document.getElementById("statCompleted").innerText=completed
document.getElementById("statPending").innerText=pending

renderCharts(completed,pending,cancelled)

}

function renderCharts(completed,pending,cancelled){

if(statusChart){
statusChart.destroy()
}

const ctx=document.getElementById("statusChart")

statusChart=new Chart(ctx,{
type:"doughnut",
data:{
labels:["Completed","Pending","Cancelled"],
datasets:[{
data:[completed,pending,cancelled],
backgroundColor:[
"#22c55e",
"#facc15",
"#ef4444"
]
}]
},
options:{
responsive:true,
maintainAspectRatio:false
}
})

let revenueData={}

orders.forEach(o=>{

let date=new Date(o.createdDate).toLocaleDateString()

if(!revenueData[date]) revenueData[date]=0

revenueData[date]+=Number(o.amount)

})

let labels=Object.keys(revenueData)
let data=Object.values(revenueData)

if(revenueChart){
revenueChart.destroy()
}

const ctx2=document.getElementById("revenueChart")

revenueChart=new Chart(ctx2,{
type:"line",
data:{
labels,
datasets:[{
label:"Revenue",
data,
borderColor:"#3b82f6",
fill:false
}]
},
options:{
responsive:true,
maintainAspectRatio:false
}
})

}

function logout(){

localStorage.removeItem(SESSION_KEY)

Toast.info("Logout","You logged out")

setTimeout(()=>{
window.location.href="index.html"
},500)

}

document.addEventListener("DOMContentLoaded",()=>{

checkAuth()

loadUser()

loadOrders()

renderOrders()

updateAnalytics()

document.getElementById("orderForm").addEventListener("submit",handleSubmit)

document.getElementById("logoutBtn").addEventListener("click",logout)

document.getElementById("nextPageBtn").addEventListener("click",()=>{
currentPage++
renderOrders()
})

document.getElementById("prevPageBtn").addEventListener("click",()=>{
currentPage--
renderOrders()
})

})