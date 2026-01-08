






CREATE Function [dbo].[fn_most_ci_current_month] ( @List varchar(max))
Returns Table
AS
Return(
		select
	Greatest( count(nullIf(people,0)) ,count(nullIF(process,0)) ,count(nullIF(technology,0)) ) 
	AS "Count of impacts per category",
    CASE
          WHEN count(nullIf(people,0)) >= count(nullIF(process,0)) AND count(nullIf(people,0)) >= count(nullIF(technology,0)) THEN
          CASE
            WHEN count(nullIf(people,0)) = count(nullIF(process,0)) AND count(nullIf(people,0)) = count(nullIF(technology,0)) THEN 'people, process, technology'
            WHEN count(nullIf(people,0)) = count(nullIF(process,0)) THEN 'people, process'
            WHEN count(nullIf(people,0)) = count(nullIF(technology,0)) THEN 'people, technology'
            ELSE 'people'
          END
        WHEN count(nullIF(process,0)) >= count(nullIf(people,0)) AND count(nullIF(process,0)) >= count(nullIF(technology,0)) THEN
          CASE
            WHEN count(nullIF(process,0)) = count(nullIf(people,0)) AND count(nullIF(process,0)) = count(nullIF(technology,0)) THEN 'people, process, technology'
            WHEN count(nullIF(process,0)) = count(nullIF(people,0)) THEN 'people, process'
            WHEN count(nullIF(process,0)) = count(nullIF(technology,0)) THEN 'process, technology'
            ELSE 'process'
          END
        WHEN count(nullIF(technology,0)) >= count(nullIf(people,0)) AND count(nullIF(technology,0)) >= count(nullIF(process,0)) THEN
          CASE
            WHEN count(nullIF(technology,0)) = count(nullIf(people,0)) AND count(nullIF(technology,0)) = count(nullIF(process,0)) THEN 'people, process, technology'
			WHEN count(nullIF(technology,0)) = count(nullIF(people,0)) THEN 'people, technology'
            WHEN count(nullIF(technology,0)) = count(nullIF(process,0)) THEN 'process, technology'
            ELSE 'technology'
          END
	END AS "Most Change Impact this month"
	from vw_changeimpact where project_id in
	(SELECT value FROM STRING_SPLIT(@List, ',',1)) and ((start_date<=getdate() and end_date>=getdate()) or
	(start_date<getdate() and end_date<getdate() and month(end_date)=month(getdate()) and year(end_date)=year(getdate())) or
	(start_date>getdate() and end_date>getdate() and month(start_date)=month(getdate()) and year(start_date)=year(getdate())))
  
);
GO

