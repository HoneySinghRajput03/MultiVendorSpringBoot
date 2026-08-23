import {
	PieChart,
	Pie,
	Cell,
	Tooltip,
	ResponsiveContainer,
} from "recharts";

const data = [
	{ name: "Products", value: 45 },
	{ name: "Orders", value: 30 },
	{ name: "Users", value: 25 },
];

const colors = ["#2563eb", "#16a34a", "#f97316"];

function DashboardPie() {
	return (
		<div className="card border-0 shadow-sm rounded-4 p-3">

			<h5 className="mb-3">
				Overview
			</h5>

			<ResponsiveContainer width="100%" height={300}>

				<PieChart>

					<Pie
						data={data}
						outerRadius={100}
						dataKey="value"
						label
					>
						{data.map((entry, index) => (
							<Cell key={index} fill={colors[index]} />
						))}
					</Pie>

					<Tooltip />

				</PieChart>

			</ResponsiveContainer>

		</div>
	);
}

export default DashboardPie;