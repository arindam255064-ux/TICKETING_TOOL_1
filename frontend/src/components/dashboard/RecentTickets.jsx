import {

Paper,
Typography,
Table,
TableHead,
TableRow,
TableCell,
TableBody,

} from "@mui/material";

export default function RecentTickets({

tickets,

}){

return(

<Paper className="dashboard-card" sx={{ p:3 }}>
<Typography
variant="h6"
mb={2}
>

Recent Tickets

</Typography>

<Table>

<TableHead>

<TableRow>

<TableCell>Ticket</TableCell>

<TableCell>Title</TableCell>

<TableCell>Status</TableCell>

<TableCell>Priority</TableCell>

</TableRow>

</TableHead>

<TableBody>

{tickets.length===0?

<TableRow>

<TableCell
colSpan={4}
align="center"
>

No tickets found

</TableCell>

</TableRow>

:

tickets.map(ticket=>(

<TableRow key={ticket.id}>

<TableCell>

{ticket.ticketNumber}

</TableCell>

<TableCell>

{ticket.title}

</TableCell>

<TableCell>

{ticket.status}

</TableCell>

<TableCell>

{ticket.priority}

</TableCell>

</TableRow>

))

}

</TableBody>

</Table>

</Paper>

);

}