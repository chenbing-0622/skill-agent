// 固定注册名单；新增目录不会自动注册为 Skill。
export const builtinSkills = [
  {
    id: "frontend-review", title: "React 代码审查",
    example: "请审查以下组件的异步请求和状态管理：\n\nfunction Orders({ query }) {\n  const [orders, setOrders] = useState([]);\n  const [loading, setLoading] = useState(false);\n  useEffect(() => {\n    setLoading(true);\n    fetch('/api/orders?q=' + encodeURIComponent(query))\n      .then(res => res.json())\n      .then(data => { setOrders(data); setLoading(false); });\n  }, [query]);\n  return loading ? <p>加载中</p> : <List items={orders} />;\n}",
  },
  { id: "api-design", title: "HTTP API 设计", example: "为会议室预约设计 HTTP API：员工查看空闲、预约和取消自己的预约；管理员管理会议室。预约不能重叠。请给出请求响应、状态码及权限约束。" },
  { id: "sql-review", title: "SQL 审查", example: "审查 PostgreSQL 查询的正确性和潜在性能问题。\n表 users(id bigint PRIMARY KEY, name text)；orders(id bigint PRIMARY KEY, user_id bigint, status text, created_at timestamptz)。除主键外暂无索引。\n目标：返回所有用户最近30天的已支付订单数，包括零订单用户。\nSELECT u.id, COUNT(*) FROM users u LEFT JOIN orders o ON u.id=o.user_id WHERE o.status='paid' AND o.created_at >= NOW() - INTERVAL '30 days' GROUP BY u.id;" },
  { id: "test-design", title: "测试设计", example: "为会议室预约设计测试场景和边界用例：时间必须在未来，不能重叠，仅预约人可以取消；管理员可以停用会议室。请列出预期结果和待确认规则。" },
  { id: "release-notes", title: "发布说明", example: "将以下原始变更整理成发布说明：v1.2.0；新增预约取消；支持按楼层筛选；修复跨天预约显示错误；旧版链接继续可用；发布日期尚未确定。" },
] as const;
